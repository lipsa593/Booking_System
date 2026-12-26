import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { ArrowRight, Bell, UserRound } from 'lucide-react';
import { Route, Switch, useLocation } from 'wouter';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { FloatingAssistant } from './pages/FloatingAssistant';
import { NotFound } from './components/ui/Shared';
import { AdminPage } from './pages/AdminPage';
import { AccountForm } from './components/forms/AccountForm';
import { BookingForm } from './components/forms/BookingForm';
import { HomePage } from './pages/HomePage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ServicesPage } from './pages/ServicesPage';
import { StaffPage } from './pages/StaffPage';
import type { DemoData, UserProfile } from './types';
import { getAuthToken, setAuthToken, backendApi } from './api';
import './index.css';
import './styles/components.css';

function App() {
  const queryClient = useQueryClient();
  // Start empty; backend resources replace these lists after they are loaded.
  const [data, setData] = useState<DemoData>({
    services: [],
    staff: [],
    bookings: [],
    reviews: [],
    brands: [],
  });
  const [isBackendLoading, setIsBackendLoading] = useState(true);
  const [backendError, setBackendError] = useState('');
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    phone: '',
  });
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(getAuthToken()));
  const [role, setRole] = useState(() => localStorage.getItem('mysa_app_role') ?? 'customer');
  const [currentPath, setPath] = useLocation();
  const isAdminPage = currentPath === '/admin';

  // Start every new page at the top instead of keeping the previous page's scroll position.
  useEffect(() => {
    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    scrollToTop();
    const frameId = window.requestAnimationFrame(scrollToTop);
    return () => window.cancelAnimationFrame(frameId);
  }, [currentPath]);

  // Load normal application resources after login.
  useEffect(() => {
    async function loadApplicationData() {
      if (!getAuthToken()) return;
      if (currentPath === '/admin' || currentPath === '/staff') return;
      try {
        setBackendError('');
        const [servicesResult, teamsResult, brandsResult, reviewsResult] = await Promise.all([
          queryClient.fetchQuery({ queryKey: ['services'], queryFn: () => backendApi.services.list('limit=100') }),
          queryClient.fetchQuery({ queryKey: ['teams'], queryFn: () => backendApi.teams.list('limit=100') }),
          queryClient.fetchQuery({ queryKey: ['brands'], queryFn: () => backendApi.brands.list('limit=100') }),
          queryClient.fetchQuery({ queryKey: ['reviews'], queryFn: () => backendApi.reviews.list('limit=100') }),
        ]);

        const backendServices = (servicesResult.services as Array<Record<string, unknown>> | undefined) ?? [];
        const backendTeams = (teamsResult.team as Array<Record<string, unknown>> | undefined) ?? [];
        const backendBrands = (brandsResult.brands as Array<Record<string, unknown>> | undefined) ?? [];
        const backendReviews = (reviewsResult.reviews as Array<Record<string, unknown>> | undefined) ?? [];

        const services = backendServices.map(item => ({
          id: String(item.id),
          name: String(item.name ?? ''),
          category: String(item.category ?? item.description ?? 'General'),
          durationMinutes: Number(item.duration ?? 0),
          price: Number(item.price ?? 0),
          description: String(item.description ?? ''),
          imageUrl: item.image ? String(item.image) : undefined,
          active: Boolean(item.isActive),
        }));

        const staff = backendTeams.map(item => ({
          id: String(item.id),
          name: String(item.name ?? ''),
          role: String(item.specialization ?? 'Team member'),
          imageUrl: item.profileImage ? String(item.profileImage) : undefined,
          specialties: item.specialization ? [String(item.specialization)] : [],
          active: Boolean(item.isAvailable),
          serviceIds: [],
          workingDays: [],
          startTime: '09:00',
          endTime: '17:00',
          daysOff: [],
        }));

        const reviews = backendReviews.map(item => {
          const booking = item.booking as Record<string, unknown> | undefined;
          const user = item.user as Record<string, unknown> | undefined;
          const service = booking?.service as Record<string, unknown> | undefined;
          const team = booking?.team as Record<string, unknown> | undefined;
          return {
            id: String(item.id),
            bookingId: String(item.bookingId ?? ''),
            customerName: String(user?.name ?? 'Customer'),
            serviceId: String(service?.id ?? ''),
            staffId: String(team?.id ?? ''),
            rating: Number(item.rating ?? 0),
            comment: String(item.comment ?? ''),
            date: String(item.createdAt ?? '').slice(0, 10),
          };
        });

        setData(current => ({
          ...current,
          services,
          staff,
          brands: backendBrands.filter(item => item.isActive !== false).map(item => String(item.name ?? '')),
          reviews,
        }));
      } catch (error) {
        setBackendError(error instanceof Error ? error.message : 'Unable to load backend data');
        console.error('Unable to load backend data', error);
      } finally {
        setIsBackendLoading(false);
      }
    }

    void loadApplicationData();
  }, [isLoggedIn, currentPath, queryClient]);

  // Load bookings only on pages that use appointments.
  useEffect(() => {
    const appointmentPages = ['/book', '/my-bookings', '/profile', '/notifications', '/staff'];
    if (!isLoggedIn || !appointmentPages.includes(currentPath)) return;

    async function loadBookings() {
      try {
        const result = await queryClient.fetchQuery({
          queryKey: ['bookings'],
          queryFn: () => backendApi.bookings.list('limit=100'),
        });
        const backendBookings = (result.bookings as Array<Record<string, unknown>> | undefined) ?? [];
        const bookings = backendBookings.map(item => {
          const user = item.user as Record<string, unknown> | undefined;
          const team = item.team as Record<string, unknown> | undefined;
          const service = item.service as Record<string, unknown> | undefined;
          const start = String(item.startTime ?? '');
          return {
            id: String(item.id),
            customerName: String(user?.name ?? ''),
            email: String(user?.email ?? ''),
            phone: String(user?.phone ?? ''),
            serviceId: String(service?.id ?? ''),
            staffId: String(team?.id ?? ''),
            date: String(item.bookingDate ?? '').slice(0, 10),
            time: start.includes('T') ? start.slice(11, 16) : start,
            status: String(item.status ?? 'PENDING').toLowerCase(),
            total: Number(item.totalPrice ?? service?.price ?? 0),
          };
        });
        setData(current => ({ ...current, bookings }));
      } catch (error) {
        console.error('Unable to load bookings', error);
      }
    }

    void loadBookings();
  }, [isLoggedIn, currentPath, queryClient]);

  // Load staff schedules and time-off only for the staff area.
  useEffect(() => {
    if (!isLoggedIn || currentPath !== '/staff' || role !== 'staff') return;

    async function loadStaffAvailability() {
      try {
        const [schedulesResult, timeOffResult] = await Promise.all([
          queryClient.fetchQuery({ queryKey: ['working-schedules'], queryFn: () => backendApi.workingSchedules.list('limit=100') }),
          queryClient.fetchQuery({ queryKey: ['time-off'], queryFn: () => backendApi.timeOff.list('limit=100') }),
        ]);
        console.log('Staff availability loaded', schedulesResult, timeOffResult);
      } catch (error) {
        console.error('Unable to load staff availability', error);
      }
    }

    void loadStaffAvailability();
  }, [isLoggedIn, currentPath, role, queryClient]);

  // Load the resources used by the admin page only when the admin page is open.
  useEffect(() => {
    if (!isLoggedIn || currentPath !== '/admin' || role !== 'admin') return;

    async function loadAdminData() {
      try {
        const [servicesResult, teamsResult, brandsResult, bookingsResult, reviewsResult] = await Promise.all([
          queryClient.fetchQuery({ queryKey: ['services'], queryFn: () => backendApi.services.list('limit=100') }),
          queryClient.fetchQuery({ queryKey: ['teams'], queryFn: () => backendApi.teams.list('limit=100') }),
          queryClient.fetchQuery({ queryKey: ['brands'], queryFn: () => backendApi.brands.list('limit=100') }),
          queryClient.fetchQuery({ queryKey: ['bookings'], queryFn: () => backendApi.bookings.list('limit=100') }),
          queryClient.fetchQuery({ queryKey: ['reviews'], queryFn: () => backendApi.reviews.list('limit=100') }),
        ]);

        const services = ((servicesResult.services as Array<Record<string, unknown>>) ?? []).map(item => ({
          id: String(item.id),
          name: String(item.name ?? ''),
          category: String(item.category ?? item.description ?? 'General'),
          durationMinutes: Number(item.duration ?? 0),
          price: Number(item.price ?? 0),
          description: String(item.description ?? ''),
          imageUrl: item.image ? String(item.image) : undefined,
          active: Boolean(item.isActive),
        }));
        const staff = ((teamsResult.team as Array<Record<string, unknown>>) ?? []).map(item => ({
          id: String(item.id),
          name: String(item.name ?? ''),
          role: String(item.specialization ?? 'Team member'),
          imageUrl: item.profileImage ? String(item.profileImage) : undefined,
          specialties: item.specialization ? [String(item.specialization)] : [],
          active: Boolean(item.isAvailable),
          serviceIds: [],
          workingDays: [],
          startTime: '09:00',
          endTime: '17:00',
          daysOff: [],
        }));
        const brands = ((brandsResult.brands as Array<Record<string, unknown>>) ?? [])
          .filter(item => item.isActive !== false)
          .map(item => String(item.name ?? ''));
        const reviews = ((reviewsResult.reviews as Array<Record<string, unknown>>) ?? []).map(item => {
          const booking = item.booking as Record<string, unknown> | undefined;
          const user = item.user as Record<string, unknown> | undefined;
          const service = booking?.service as Record<string, unknown> | undefined;
          const team = booking?.team as Record<string, unknown> | undefined;
          return {
            id: String(item.id),
            bookingId: String(item.bookingId ?? ''),
            customerName: String(user?.name ?? 'Customer'),
            serviceId: String(service?.id ?? ''),
            staffId: String(team?.id ?? ''),
            rating: Number(item.rating ?? 0),
            comment: String(item.comment ?? ''),
            date: String(item.createdAt ?? '').slice(0, 10),
          };
        });
        const bookings = ((bookingsResult.bookings as Array<Record<string, unknown>>) ?? []).map(item => {
          const user = item.user as Record<string, unknown> | undefined;
          const team = item.team as Record<string, unknown> | undefined;
          const service = item.service as Record<string, unknown> | undefined;
          const start = String(item.startTime ?? '');
          return {
            id: String(item.id),
            customerName: String(user?.name ?? ''),
            email: String(user?.email ?? ''),
            phone: String(user?.phone ?? ''),
            serviceId: String(service?.id ?? ''),
            staffId: String(team?.id ?? ''),
            date: String(item.bookingDate ?? '').slice(0, 10),
            time: start.includes('T') ? start.slice(11, 16) : start,
            status: String(item.status ?? 'PENDING').toLowerCase(),
            total: Number(item.totalPrice ?? service?.price ?? 0),
          };
        });
        setData({ services, staff, brands, reviews, bookings });
      } catch (error) {
        console.error('Unable to load admin data', error);
      }
    }

    void loadAdminData();
  }, [isLoggedIn, currentPath, role, queryClient]);

  // Update part of the app data without replacing the other parts.
  function updateDemoData(changes: Partial<DemoData>) {
    setData(currentData => ({ ...currentData, ...changes }));
  }

  // Look up a service or team member by their ID.
  function findService(serviceId: string) {
    return data.services.find(service => service.id === serviceId);
  }

  function findStaffMember(staffId: string) {
    return data.staff.find(person => person.id === staffId);
  }

  // The role selector is a demo shortcut to the customer, staff, and admin pages.
  function changeRole(nextRole: string) {
    setRole(nextRole);
    localStorage.setItem('mysa_app_role', nextRole);

    if (nextRole === 'customer') {
      setPath('/');
      return;
    }

    setPath(`/${nextRole}`);
  }

  function showCustomerView() {
    setRole('customer');
    localStorage.setItem('mysa_app_role', 'customer');
  }

  return (
    <div className="grain min-h-screen">
      {!isAdminPage && (
        <SiteHeader
          isLoggedIn={isLoggedIn}
          notificationCount={isLoggedIn
            ? data.bookings.filter(booking =>
              booking.email.toLowerCase() === profile.email.toLowerCase()
              && booking.status !== 'cancelled'
              && booking.date >= new Date().toISOString().slice(0, 10),
            ).length
            : 0}
          onCustomerNavigate={showCustomerView}
        />
      )}

      <Switch>
        <Route path="/">
          <HomePage services={data.services} brands={data.brands} reviews={data.reviews} serviceById={findService} />
        </Route>

        <Route path="/services">
        {isLoggedIn ? (
          <ServicesPage services={data.services} />
        ) : (
         <main className="account-access wrap page-in">
              <section className="account-card card">
                <h1 className="serif">Sign in to Know About The Service.</h1>
                <p className="account-intro">Please sign in before choosing your service and appointment time.</p>
                <Link className="btn" href="/login">Sign in to continue <ArrowRight size={16} /></Link>
              </section>
            </main>
            )}
        </Route>

        <Route path="/login">
          <AccountForm
            mode="login"
            onAuthenticated={(authenticatedProfile, authenticatedRole) => {
              setProfile(authenticatedProfile);
              const nextRole = authenticatedRole === 'admin' ? 'admin' : authenticatedRole === 'therapist' ? 'staff' : 'customer';
              setRole(nextRole);
              localStorage.setItem('mysa_app_role', nextRole);
              setIsLoggedIn(true);
              setPath(nextRole === 'admin' ? '/admin' : nextRole === 'staff' ? '/staff' : '/');
            }}
          />
        </Route>

        <Route path="/signup">
          <AccountForm
            mode="signup"
            onAuthenticated={(authenticatedProfile, authenticatedRole) => {
              setProfile(authenticatedProfile);
              const nextRole = authenticatedRole === 'admin' ? 'admin' : authenticatedRole === 'therapist' ? 'staff' : 'customer';
              setRole(nextRole);
              localStorage.setItem('mysa_app_role', nextRole);
              setIsLoggedIn(true);
              setPath('/');
            }}
          />
        </Route>

        <Route path="/profile">
          {isLoggedIn ? (
            <ProfilePage
              profile={profile}
              onSave={setProfile}
              bookings={data.bookings}
              reviews={data.reviews}
              onAddReview={review => updateDemoData({ reviews: [review, ...data.reviews] })}
              serviceById={findService}
              onLogout={() => {
                setAuthToken(null);
                localStorage.removeItem('mysa_app_role');
                setIsLoggedIn(false);
                setRole('customer');
                setProfile({ name: '', email: '', phone: '' });
                setPath('/');
              }}
            />
          ) : (
            <main className="account-access wrap page-in">
              <section className="account-card card">
                <div className="account-brand-mark"><UserRound size={22} /></div>
                <h1 className="serif">Sign in to view your profile.</h1>
                <p className="account-intro">Your profile details are available after you sign in.</p>
                <Link className="btn" href="/login">Sign in <ArrowRight size={16} /></Link>
              </section>
            </main>
          )}
        </Route>

        <Route path="/notifications">
          {isLoggedIn ? (
            <NotificationsPage bookings={data.bookings} profile={profile} />
          ) : (
            <main className="account-access wrap page-in">
              <section className="account-card card">
                <div className="account-brand-mark"><Bell size={22} /></div>
                <h1 className="serif">Sign in to view notifications.</h1>
                <p className="account-intro">Your appointment updates are available after you sign in.</p>
                <Link className="btn" href="/login">Sign in <ArrowRight size={16} /></Link>
              </section>
            </main>
          )}
        </Route>

        <Route path="/book">
          {isLoggedIn ? (
            <BookingForm
              services={data.services}
              staff={data.staff}
              bookings={data.bookings}
              save={bookings => updateDemoData({ bookings })}
            />
          ) : (
            <main className="account-access wrap page-in">
              <section className="account-card card">
                <h1 className="serif">Sign in to book a visit.</h1>
                <p className="account-intro">Please sign in before choosing your service and appointment time.</p>
                <Link className="btn" href="/login">Sign in to continue <ArrowRight size={16} /></Link>
              </section>
            </main>
          )}
        </Route>

        <Route path="/my-bookings">
          <MyBookingsPage
            data={data}
            serviceById={findService}
            staffById={findStaffMember}
            update={bookings => updateDemoData({ bookings })}
            reviews={data.reviews}
            updateReviews={reviews => updateDemoData({ reviews })}
            services={data.services}
            staff={data.staff}
          />
        </Route>

        <Route path="/staff">
          {isLoggedIn ? (
            <StaffPage
              data={data}
              serviceById={findService}
              staffById={findStaffMember}
              update={bookings => updateDemoData({ bookings })}
            />
          ) : (
            <main className="account-access wrap page-in">
              <section className="account-card card">
                <div className="account-brand-mark"><UserRound size={22} /></div>
                <h1 className="serif">Sign in to view the staff schedule.</h1>
                <p className="account-intro">Create an account or sign in to continue to the studio schedule.</p>
                <Link className="btn" href="/signup">Create an account <ArrowRight size={16} /></Link>
                <p className="account-switch">Already have an account? <Link href="/login">Sign in</Link></p>
              </section>
            </main>
          )}
        </Route>

        <Route path="/admin">
          <AdminPage
            data={data}
            patch={updateDemoData}
            serviceById={findService}
            staffById={findStaffMember}
            profile={profile}
          />
        </Route>

        <Route>
          <NotFound onBack={() => setPath('/')} />
        </Route>
      </Switch>

      {!isAdminPage && <SiteFooter />}
      {!isAdminPage && <FloatingAssistant />}
    </div>
  );
}

export default App;
