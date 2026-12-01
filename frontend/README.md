civicConnect/
│
├── backend/
│   ├── src/
│   │   ├── common/
│   │   │   ├── config/
│   │   │   │   └── db.js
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
│   │   │   ├── axios.js
│   │   │   └── organisationRequest.api.js
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   ├── components/
│   │   │   └── subscription/
│   │   │       ├── ApplicationSuccess.jsx
│   │   │       ├── HeadDetails.jsx
│   │   │       ├── OrganisationApplicationForm.jsx
│   │   │       ├── OrganisationDetails.jsx
│   │   │       └── SubscriptionAgreement.jsx
│   │   ├── pages/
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