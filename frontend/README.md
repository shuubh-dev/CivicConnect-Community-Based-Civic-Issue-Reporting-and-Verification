civicConnect/
│
├── backend/
│   ├── src/
│   │   ├── common/
│   │   │   ├── config/
│   │   │   │   └── db.js
│   │   │   ├── middlewares/              (empty)
│   │   │   └── utils/
│   │   │       ├── generateCode.js
│   │   │       ├── hashCode.js
│   │   │       └── sendEmail.js
│   │   │
│   │   ├── modules/
│   │   │   ├── organisation/
│   │   │   │   └── organisation.model.js
│   │   │   ├── organisationRequest/
│   │   │   │   ├── organisationRequest.controller.js
│   │   │   │   ├── organisationRequest.model.js
│   │   │   │   └── organisationRequest.routes.js
│   │   │   ├── revenue/
│   │   │   │   └── revenue.model.js
│   │   │   └── user/
│   │   │       ├── otp.model.js
│   │   │       ├── user.controller.js
│   │   │       ├── user.middleware.js
│   │   │       ├── user.model.js
│   │   │       └── user.routes.js
│   │   │
│   │   ├── scripts/
│   │   │   └── createAdmin.js
│   │   └── app.js
│   │
│   ├── .env
│   ├── package-lock.json
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   ├── src/
│   │   ├── api/
│   │   │   ├── admin.api.js
│   │   │   ├── auth.api.js
│   │   │   ├── axios.api.js
│   │   │   └── organisationRequest.api.js
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminNavbar.jsx
│   │   │   │   └── AdminProtectedRoute.jsx
│   │   │   ├── head/
│   │   │   │   └── HeadProtectedRoute.jsx
│   │   │   └── subscription/
│   │   │       ├── ApplicationSuccess.jsx
│   │   │       ├── BoundaryVerification.jsx
│   │   │       ├── HeadDetails.jsx
│   │   │       ├── OrganisationApplicationForm.jsx
│   │   │       ├── OrganisationDetails.jsx
│   │   │       └── SubscriptionAgreement.jsx
│   │   ├── layouts/
│   │   │   ├── AdminLayout.jsx
│   │   │   └── HeadLayout.jsx
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── admin/
│   │   │   │   ├── AdminLogin.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── OrganisationDetails.jsx
│   │   │   │   ├── Organisations.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   ├── RequestDetails.jsx
│   │   │   │   ├── Requests.jsx
│   │   │   │   └── Revenue.jsx
│   │   │   ├── head/
│   │   │   │   └── Dashboard.jsx
│   │   │   ├── Home.jsx
│   │   │   └── Subscription.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
│
└── .gitignore