# Skipli Challenge - Project Management Tool

A comprehensive project management application similar to Trello, featuring real-time collaboration, drag-and-drop task management, and GitHub integration.

## Features

-   **Board Management**: Create and manage multiple project boards.
-   **Lists & Cards**: Organize tasks into lists (cards) with drag-and-drop support.
-   **Task Management**:
    -   Create, edit, delete tasks.
    -   Assign members to tasks.
    -   Add due dates, descriptions, and labels.
    -   **GitHub Integration**: Attach GitHub Issues, Pull Requests, Commits, and Branches to tasks.
-   **Real-time Collaboration**: Updates are reflected instantly across all connected clients using Socket.IO.
-   **User Authentication**: Secure sign-up and login via email verification.
-   **Notifications**: Real-time alerts for invitations with action buttons and updates.

## Screenshots

| Login | Verify Account |
|:---:|:---:|
| ![Login](./assets/images/login.png) | ![Verify](./assets/images/verify.png) |

| Dashboard | Board View |
|:---:|:---:|
| ![Dashboard](./assets/images/dashboard.png) | ![Board Information](./assets/images/board-detail.png) |

| Create Card | Create Task |
|:---:|:---:|
| ![Create Card](./assets/images/add-card.png) | ![Create Task](./assets/images/add-task.png) |

| Task Detail | Update Card |
|:---:|:---:|
| ![Task Detail](./assets/images/task-detail.png) | ![Update Card](./assets/images/update-card.png) |

| GitHub Integration | Notifications |
|:---:|:---:|
| ![GitHub](./assets/images/task-github-attachment.png) | ![Notification](./assets/images/noti.png) |

| User Profile |
|:---:|
| ![Profile](./assets/images/user-profile.png) |


## Prerequisites

-   [Node.js](https://nodejs.org/) (v14 or higher)
-   [npm](https://www.npmjs.com/)
-   A Firebase project (for Firestore database)
-   A GitHub OAuth App (for integration features)

## Project Structure

-   `backend/`: Node.js/Express server with Socket.IO and Firebase Admin SDK.
-   `frontend/`: React application built with Vite, Ant Design, and Tailwind CSS.

---

## Getting Started

### 1. Firebase Setup (Required)
1.  Go to [Firebase Console](https://console.firebase.google.com/).
2.  Create a new project.
3.  Navigate to **Build** > **Firestore Database** and clicking **Create Database**.
    -   Start in **Test Mode** (for development).
4.  Go to **Project Settings** > **Service accounts**.
5.  Click **Generate new private key**.
6.  Rename the downloaded file to `serviceAccountKey.json`.
7.  Move this file to the `backend/config/` directory.

### 2. Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  **Environment Configuration**:
    -   Create a `.env` file based on `.env.example`.
    -   **Firebase**: Ensure `serviceAccountKey.json` is in `backend/config/` as per step 1.
    -   **Gmail**: Configure `EMAIL_USER` and `EMAIL_PASS` (App Password) for sending invitations.
    -   **GitHub**: Create a GitHub OAuth App and fill in `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`. You can get from here: https://github.com/settings/developers

    ```bash
    cp .env.example .env
    # Edit .env with your credentials
    ```

4.  Start the server:
    ```bash
    npm run dev
    ```
    The server will start on port 5000 (default).

### 2. Frontend Setup

1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  **Environment Configuration**:
    -   Create a `.env` file based on `.env.example`.
    -   Ensure `VITE_API_URL` points to your running backend server.

    ```bash
    cp .env.example .env
    ```

4.  Start the development server:
    ```bash
    npm run dev
    ```
    The application will act as `http://localhost:5173`.

---

## GitHub Integration Setup

To enable GitHub attachments:

1.  Go to [GitHub Developer Settings](https://github.com/settings/developers).
2.  Create a "New OAuth App".
3.  Set the **Homepage URL** to your frontend URL (e.g., `http://localhost:5173/dashboard`).
4.  Set the **Authorization callback URL** to `http://localhost:5173/oauth/callback`.
5.  Copy the Client ID and Client Secret to your `backend/.env` file.

## Troubleshooting

-   **Connection Errors**: Ensure both backend and frontend servers are running. Check `VITE_API_URL` in frontend `.env`.
-   **Firebase Errors**: Verify `serviceAccountKey.json` path in `backend/.env`.
-   **GitHub Errors**: Ensure the callback URL in GitHub matches your frontend route exactly.

## License

[MIT](https://choosealicense.com/licenses/mit/)
