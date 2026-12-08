import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "../pages/Login";
import OwnerRegister from "../pages/OwnerRegister";
import OwnerVerifyEmail from "../pages/OwnerVerifyEmail";

import OwnerLayout from "../layouts/OwnerLayout";

import OwnerDashboard from "../pages/owner/OwnerDashboard";
import Restaurants from "../pages/owner/Restaurants";
import AddRestaurant from "../pages/owner/AddRestaurant";
import Pricing from "../pages/owner/Pricing";
import RestaurantDetails from "../pages/owner/RestaurantDetails";
import EditRestaurant from "../pages/owner/EditRestaurant";
import AddMenu from "../pages/owner/AddMenu";
import ManageMenu from "../pages/owner/ManageMenu";
import EditMenu from "../pages/owner/EditMenu";
import EmployeeManagement from "../pages/owner/EmployeeManagement";
import AddEmployee from "../pages/owner/AddEmployee";
import AcceptInvitation from "../pages/owner/AcceptInvitation";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        

        

        <Route
    path="/accept-invitation"
    element={<AcceptInvitation />}
/>

<Route path="/login" element={<Login />} />
<Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/owner/register"
          element={<OwnerRegister />}
        />

        <Route
          path="/owner/verify-email"
          element={<OwnerVerifyEmail />}
        />


        {/* Owner layout: all these pages share the navbar and sidebar */}
        <Route path="/owner" element={<OwnerLayout />}>
          <Route
            index
            element={
              <Navigate
                to="/owner/dashboard"
                replace
              />
            }
          />

          <Route
            path="dashboard"
            element={<OwnerDashboard />}
          />

          <Route
    path="/owner/restaurants/:restaurantId/employees"
    element={<EmployeeManagement />}
/>

<Route
    path="/owner/restaurants/:restaurantId/employees/add"
    element={<AddEmployee />}
/>

          <Route
            path="restaurants"
            element={<Restaurants />}
          />

          <Route
            path="restaurants/add"
            element={<AddRestaurant />}
          />

          <Route
            path="restaurants/:restaurantId"
            element={<RestaurantDetails />}
          />

          
<Route
  path="restaurants/:restaurantId/menu"
  element={<AddMenu />}
/>

<Route
  path="restaurants/:restaurantId/manage-menu"
  element={<ManageMenu />}
/>

<Route
  path="restaurants/:restaurantId/edit-menu/:menuItemId"
  element={<EditMenu />}
/>


          <Route
            path="/owner/restaurants/:id/edit"
            element={<EditRestaurant />}
          />

          <Route
            path="pricing"
            element={<Pricing />}
          />

          <Route
            path="profile"
            element={
              <div className="p-8">Profile</div>
            }
          />
        </Route>

        {/* Fallback */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;