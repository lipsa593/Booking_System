import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { AdminAppointments } from '../components/admin/AdminAppointments';
import { AdminAvailability } from '../components/admin/AdminAvailability';
import { AdminBrands } from '../components/admin/AdminBrands';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminServices } from '../components/admin/AdminServices';
import { AdminSidebar, type AdminTab } from '../components/admin/AdminSidebar';
import { AdminTeam } from '../components/admin/AdminTeam';
import type { DemoData, Service, Staff, UserProfile } from '../types';
import { today } from '../utils/format';
import { isStaffSlotAvailable } from '../utils/availability';
import { backendApi } from '../api';

type AdminPageProps = {
  data: DemoData;
  patch: (data: Partial<DemoData>) => void;
  serviceById: (id: string) => Service | undefined;
  staffById: (id: string) => Staff | undefined;
  profile: UserProfile;
};

export function AdminPage({ data, patch, serviceById, staffById, profile }: AdminPageProps) {
  const queryClient = useQueryClient();
  const [currentTab, setCurrentTab] = useState<AdminTab>('Overview');
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const categoriesQuery = useQuery({
    queryKey: ['service-categories'],
    queryFn: () => backendApi.serviceCategories.list(),
  });
  const serviceCategories = categoriesQuery.data?.categories ?? [];

  const activeBookings = data.bookings.filter(booking => booking.status !== 'cancelled');
  const upcomingBookings = activeBookings.filter(booking => booking.date >= today);
  const revenue = activeBookings
    .filter(booking => booking.status !== 'no-show')
    .reduce((total, booking) => total + booking.total, 0);

  function startAddingService() {
    setEditingService({
      id: `s${Date.now()}`,
      name: '',
      category: serviceCategories[0] ?? '',
      durationMinutes: 60,
      price: 75,
      description: '',
      active: true,
    });
  }

  async function saveService(service: Service) {
    try {
      const payload = {
        name: service.name,
        category: service.category,
        description: service.description,
        price: service.price,
        duration: service.durationMinutes,
        isActive: service.active,
        ...(service.imageUrl && { image: service.imageUrl }),
      };
      const isExisting = /^\d+$/.test(service.id);
      const saved = isExisting
        ? await backendApi.services.update(service.id, payload) as Record<string, unknown>
        : await backendApi.services.create(payload) as Record<string, unknown>;
      const savedId = String(saved.id ?? service.id);
      const savedService = { ...service, id: savedId };
      const updatedServices = isExisting
        ? data.services.map(item => item.id === service.id ? savedService : item)
        : [...data.services, savedService];
      patch({ services: updatedServices });
      await queryClient.invalidateQueries({ queryKey: ['services'] });
      setEditingService(null);
    } catch (error) {
      console.error('Unable to save service', error);
    }
  }

  async function toggleService(serviceId: string) {
    const service = data.services.find(item => item.id === serviceId);
    if (!service) return;
    try {
      await backendApi.services.update(serviceId, { isActive: !service.active });
      patch({ services: data.services.map(item => item.id === serviceId ? { ...item, active: !item.active } : item) });
      await queryClient.invalidateQueries({ queryKey: ['services'] });
    } catch (error) {
      console.error('Unable to change service status', error);
    }
  }

  async function deleteService(serviceId: string) {
    try {
      await backendApi.services.remove(serviceId);
      patch({ services: data.services.filter(item => item.id !== serviceId) });
      await queryClient.invalidateQueries({ queryKey: ['services'] });
    } catch (error) {
      console.error('Unable to delete service', error);
    }
  }

  async function changeBrands(nextBrands: string[]) {
    try {
      const result = await backendApi.brands.list('limit=100');
      const existing = (result.brands as Array<Record<string, unknown>>) ?? [];
      const existingNames = new Set(existing.map(item => String(item.name ?? '')));

      for (const name of nextBrands) {
        if (!existingNames.has(name)) {
          await backendApi.brands.create({ name, isActive: true });
        }
      }
      for (const item of existing) {
        const name = String(item.name ?? '');
        if (!nextBrands.includes(name)) {
          await backendApi.brands.remove(String(item.id));
        }
      }
      patch({ brands: nextBrands });
      await queryClient.invalidateQueries({ queryKey: ['brands'] });
    } catch (error) {
      console.error('Unable to save brands', error);
    }
  }

  async function addTeamMember(person: Omit<Staff, 'id'>, account?: { email: string; password: string }) {
    if (!account) return;

    try {
      const result = await backendApi.auth.createStaff({
        name: person.name,
        email: account.email,
        password: account.password,
        specialization: person.role,
        profileImage: person.imageUrl,
        isAvailable: person.active,
      }) as { team: { id: number } };

      patch({
        staff: [
          ...data.staff,
          { id: String(result.team.id), ...person },
        ],
      });
    } catch (error) {
      console.error('Unable to create staff account', error);
    }
  }

  async function updateStaffMember(staffId: string, updatedPerson: Omit<Staff, 'id'>) {
    const updatedStaff = data.staff.map(person => person.id === staffId ? { ...person, ...updatedPerson } : person);
    const changedPerson = updatedStaff.find(person => person.id === staffId);
    const updatedBookings = changedPerson
      ? data.bookings.map(booking => {
        if (booking.staffId !== staffId || ['cancelled', 'completed', 'no-show'].includes(booking.status)) return booking;
        const service = serviceById(booking.serviceId);
        if (!service || isStaffSlotAvailable(changedPerson, booking.date, booking.time, service, data.bookings, data.services, booking.id)) return booking;
        return { ...booking, status: 'reassignment-required' };
      })
      : data.bookings;

    patch({ staff: updatedStaff, bookings: updatedBookings });
    try {
      await backendApi.teams.update(staffId, {
        name: updatedPerson.name,
        specialization: updatedPerson.role,
        profileImage: updatedPerson.imageUrl,
        isAvailable: updatedPerson.active,
      });
      await queryClient.invalidateQueries({ queryKey: ['teams'] });
    } catch (error) {
      console.error('Unable to update staff', error);
    }
  }

  async function deleteStaffMember(staffId: string) {
    try {
      await backendApi.teams.remove(staffId);
      patch({ staff: data.staff.filter(person => person.id !== staffId) });
      await queryClient.invalidateQueries({ queryKey: ['teams'] });
    } catch (error) {
      console.error('Unable to delete staff', error);
    }
  }

  function toggleStaffActive(staffId: string) {
    const person = staffById(staffId);
    if (!person) return;
    updateStaffMember(staffId, { ...person, active: !person.active });
  }

  async function updateBookingStatus(bookingId: string, status: string) {
    try {
      await backendApi.bookings.update(bookingId, { status: status.toUpperCase() });
      patch({
        bookings: data.bookings.map(booking =>
          booking.id === bookingId ? { ...booking, status } : booking,
        ),
      });
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    } catch (error) {
      console.error('Unable to update booking status', error);
    }
  }

  async function reassignBooking(bookingId: string, staffId: string) {
    try {
      await backendApi.bookings.update(bookingId, { teamId: Number(staffId), status: 'CONFIRMED' });
      patch({
        bookings: data.bookings.map(booking =>
          booking.id === bookingId ? { ...booking, staffId, status: 'confirmed' } : booking,
        ),
      });
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    } catch (error) {
      console.error('Unable to reassign booking', error);
    }
  }

  async function deleteBooking(bookingId: string) {
    try {
      await backendApi.bookings.remove(bookingId);
      patch({ bookings: data.bookings.filter(booking => booking.id !== bookingId) });
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    } catch (error) {
      console.error('Unable to delete booking', error);
    }
  }

  const reassignmentRequiredCount = data.bookings.filter(booking => booking.status === 'reassignment-required').length;

  return (
    <main className="admin-layout page-in">
      <AdminSidebar
        currentTab={currentTab}
        upcomingCount={upcomingBookings.length}
        onChangeTab={setCurrentTab}
        onOpenProfile={() => setShowProfile(true)}
      />

      <section className="admin-content">
        {showProfile ? (
          <div className="admin-profile-page">
            <div className="admin-profile-heading">
              <div>
                <p className="eyebrow">ACCOUNT DETAILS</p>
                <h1 className="serif">Admin profile</h1>
              </div>
              <button className="btn btn-outline btn-sm" type="button" onClick={() => setShowProfile(false)}>Close profile</button>
            </div>
            <section className="admin-profile-card card">
              <div className="admin-profile-avatar">MH</div>
              <div className="admin-profile-details">
                <div><span>Name</span><strong>{profile.name || 'Mysa House Administrator'}</strong></div>
                <div><span>Email</span><strong>{profile.email || 'admin@mysahouse.com'}</strong></div>
                <div><span>Phone</span><strong>{profile.phone || 'Not provided'}</strong></div>
                <div><span>Role</span><strong>Administrator</strong></div>
                <div><span>Account status</span><strong>Active</strong></div>
              </div>
            </section>
          </div>
        ) : currentTab === 'Overview' && (
          <AdminOverview
            services={data.services}
            staff={data.staff}
            upcomingBookings={upcomingBookings}
            revenue={revenue}
            serviceById={serviceById}
            staffById={staffById}
            onChangeTab={setCurrentTab}
            reassignmentRequiredCount={reassignmentRequiredCount}
          />
        )}

        {!showProfile && currentTab === 'Services' && (
          <AdminServices
            services={data.services}
            editingService={editingService}
            categories={serviceCategories}
            onAdd={startAddingService}
            onEdit={setEditingService}
            onSave={saveService}
            onCancelEdit={() => setEditingService(null)}
            onToggleActive={toggleService}
            onDelete={deleteService}
          />
        )}

        {!showProfile && currentTab === 'Team' && (
          <AdminTeam
            staff={data.staff}
            services={data.services}
            onAdd={addTeamMember}
            onUpdate={updateStaffMember}
            onToggleActive={toggleStaffActive}
            onDelete={deleteStaffMember}
          />
        )}

        {!showProfile && currentTab === 'Brands' && (
          <AdminBrands
            brands={data.brands}
            onChange={changeBrands}
          />
        )}

        {!showProfile && currentTab === 'Appointments' && (
          <AdminAppointments
            bookings={data.bookings}
            staff={data.staff}
            services={data.services}
            serviceById={serviceById}
            staffById={staffById}
            onUpdateStatus={updateBookingStatus}
            onReassign={reassignBooking}
            onDelete={deleteBooking}
          />
        )}

        {!showProfile && currentTab === 'Team Availability' && (
          <AdminAvailability
            staff={data.staff}
            bookings={data.bookings}
            services={data.services}
            onUpdateStaff={(person) => updateStaffMember(person.id, person)}
          />
        )}

      </section>
    </main>
  );
}
