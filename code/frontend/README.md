# CivicConnect - Folder Structure

```text
civicConnect/
├── backend/
│   ├── src/
│   │   ├── common/
│   │   │   ├── config/
│   │   │   │   └── db.js
│   │   │   ├── middlewares/
│   │   │   └── utils/
│   │   │       ├── generateCode.js
│   │   │       ├── hashCode.js
│   │   │       └── sendEmail.js
│   │   ├── modules/
│   │   │   ├── authority/
│   │   │   │   ├── authority.controller.js
│   │   │   │   ├── authority.model.js
│   │   │   │   ├── authority.routes.js
│   │   │   │   └── supervisor.routes.js
│   │   │   ├── complaint/
│   │   │   │   ├── complaint.controller.js
│   │   │   │   ├── complaint.model.js
│   │   │   │   └── complaint.routes.js
│   │   │   ├── organisation/
│   │   │   │   └── organisation.model.js
│   │   │   ├── organisationRequest/
│   │   │   │   ├── organisationRequest.controller.js
│   │   │   │   ├── organisationRequest.model.js
│   │   │   │   └── organisationRequest.routes.js
│   │   │   ├── revenue/
│   │   │   │   └── revenue.model.js
│   │   │   ├── task/
│   │   │   │   ├── task.controller.js
│   │   │   │   ├── task.model.js
│   │   │   │   └── task.routes.js
│   │   │   └── user/
│   │   │       ├── otp.model.js
│   │   │       ├── user.controller.js
│   │   │       ├── user.middleware.js
│   │   │       ├── user.model.js
│   │   │       └── user.routes.js
│   │   ├── scripts/
│   │   │   └── createAdmin.js
│   │   └── app.js
│   ├── .env
│   ├── package-lock.json
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── api/
│   │   │   ├── admin.api.js
│   │   │   ├── auth.api.js
│   │   │   ├── axios.api.js
│   │   │   ├── head.api.js
│   │   │   ├── organisationRequest.api.js
│   │   │   └── supervisor.api.js
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminNavbar.jsx
│   │   │   │   └── AdminProtectedRoute.jsx
│   │   │   ├── head/
│   │   │   │   ├── HeadNavbar.jsx
│   │   │   │   └── HeadProtectedRoute.jsx
│   │   │   ├── supervisor/
│   │   │   │   ├── SupervisorNavbar.jsx
│   │   │   │   └── SupervisorProtectedRoute.jsx
│   │   │   └── subscription/
│   │   │       ├── ApplicationSuccess.jsx
│   │   │       ├── BoundaryVerification.jsx
│   │   │       ├── HeadDetails.jsx
│   │   │       ├── OrganisationApplicationForm.jsx
│   │   │       ├── OrganisationDetails.jsx
│   │   │       └── SubscriptionAgreement.jsx
│   │   ├── layouts/
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── HeadLayout.jsx
│   │   │   └── SupervisorLayout.jsx
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminLogin.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── OrganisationDetails.jsx
│   │   │   │   ├── Organisations.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   ├── RequestDetails.jsx
│   │   │   │   ├── Requests.jsx
│   │   │   │   └── Revenue.jsx
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── head/
│   │   │   │   ├── Authorities.jsx
│   │   │   │   ├── Complaints.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Performance.jsx
│   │   │   │   └── Reports.jsx
│   │   │   ├── supervisor/
│   │   │   │   └── Dashboard.jsx
│   │   │   ├── ApiRouteMap.jsx
│   │   │   ├── Home.jsx
│   │   │   └── Subscription.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
└── .gitignore
```
