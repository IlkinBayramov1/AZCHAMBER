import { Route, Routes } from "react-router-dom";
import { ROUTES } from "./routes";
import ScrollManager from "../components/ScrollManager/ScrollManager";
import PublicLayout from "../layouts/PublicLayout/PublicLayout";
import PortalLayout from "../layouts/PortalLayout/PortalLayout";
import AdminLayout from "../layouts/AdminLayout/AdminLayout";
import ProtectedRoute from "../features/auth/ProtectedRoute";
import AdminLoginPage from "../features/auth/AdminLoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import PortalDashboard from "../features/member-portal/PortalDashboard";
import CompanyProfile from "../features/member-portal/CompanyProfile";
import MemberDirectory from "../features/member-portal/MemberDirectory";
import AccountSettings from "../features/member-portal/AccountSettings";
import AdminDashboard from "../features/admin/AdminDashboard";
import SubmissionsPage from "../features/admin/SubmissionsPage";
import MembersPage from "../features/admin/MembersPage";
import EventsPage from "../features/admin/EventsPage";
import NewsletterPage from "../features/admin/NewsletterPage";
import Home from "../pages/Home/Home";
import About from "../pages/About/About";
import Membership from "../pages/Membership/Membership";
import Members from "../pages/Members/Members";
import Services from "../pages/Services/Services";
import Trade from "../pages/Trade/Trade";
import Invest from "../pages/Invest/Invest";
import DoingBusiness from "../pages/DoingBusiness/DoingBusiness";
import Apply from "../pages/Apply/Apply";
import Events from "../pages/Events/Events";
import EventDetail from "../pages/Events/EventDetail";
import Insights from "../pages/Insights/Insights";
import Article from "../pages/Insights/Article";
import Partnerships from "../pages/Partnerships/Partnerships";
import Sectors from "../pages/Sectors/Sectors";
import Resources from "../pages/Resources/Resources";
import Contact from "../pages/Contact/Contact";
import MemberPortal from "../pages/MemberPortal/MemberPortal";
import CountryNetwork from "../pages/CountryNetwork/CountryNetwork";
import NotFound from "../pages/NotFound/NotFound";

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path={ROUTES.home.path} element={<Home />} />
          <Route path={ROUTES.about.path} element={<About />} />
          <Route path={ROUTES.membership.path} element={<Membership />} />
          <Route path={ROUTES.members.path} element={<Members />} />
          <Route path={ROUTES.apply.path} element={<Apply />} />
          <Route path={ROUTES.services.path} element={<Services />} />
          <Route path={ROUTES.trade.path} element={<Trade />} />
          <Route path={ROUTES.invest.path} element={<Invest />} />
          <Route path={ROUTES.doing.path} element={<DoingBusiness />} />
          <Route path={ROUTES.events.path} element={<Events />} />
          <Route path={`${ROUTES.events.path}/:slug`} element={<EventDetail />} />
          <Route path={ROUTES.insights.path} element={<Insights />} />
          <Route path={`${ROUTES.insights.path}/:slug`} element={<Article />} />
          <Route path={ROUTES.partners.path} element={<Partnerships />} />
          <Route path={ROUTES.sectors.path} element={<Sectors />} />
          <Route path={ROUTES.resources.path} element={<Resources />} />
          <Route path={ROUTES.contact.path} element={<Contact />} />
          <Route path={ROUTES.network.path} element={<CountryNetwork />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Member login is a full-screen page without the site header and footer */}
        <Route path={ROUTES.portal.path} element={<MemberPortal />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute allowedRoles={["MEMBER", "ADMIN", "COUNTRY_ADMIN"]} redirectTo={ROUTES.portal.path} />}>
          <Route path="/portal" element={<PortalLayout />}>
            <Route index element={<PortalDashboard />} />
            <Route path="company" element={<CompanyProfile />} />
            <Route path="directory" element={<MemberDirectory />} />
            <Route path="settings" element={<AccountSettings />} />
          </Route>
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<ProtectedRoute allowedRoles={["ADMIN", "COUNTRY_ADMIN"]} redirectTo="/admin/login" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="submissions" element={<SubmissionsPage />} />
            <Route path="members" element={<MembersPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="newsletter" element={<NewsletterPage />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
