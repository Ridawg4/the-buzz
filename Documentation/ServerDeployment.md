# The Buzz - Deployment Guide

## 1. Overview

This document explains how to deploy the WSBU 88.3 The Buzz
website to the Team White university server.

The application consists of three main parts:

- **Frontend:** React, Vite, JavaScript, and CSS.
- **Backend:** Java and Spring Boot.
- **Database:** MySQL.

## 2. Prerequisites

Before deploying the project, make sure the following
software is installed on the server:

- Java
- Maven
- Node.js
- npm
- MySQL
- Git

You will also need:

- Access to the Team White server.
- Access to The Buzz GitHub repository.
- University VPN access, if required.
- Server and database credentials.

## 3. Connecting to the Server

Open a terminal and connect to the Team White server using SSH.

```bash
ssh -p 2022 teamwhite@teamwhite.redzulu.com
```

Enter the server password when prompted.

If the connection fails, make sure you are connected to
the university network or VPN and verify the SSH port.

## 4. Verify Required Software

After connecting to the server, verify that the required
software is installed by running the following commands:

```bash
java -version
mvn -version
node -v
npm -v
mysql --version
git --version
```

Make sure the installed Java version is compatible with
the version specified in the project's pom.xml file.

## 5. Updating the Project

Navigate to the project repository on the server.

```bash
cd ~/the-buzz
```

Check the current status of the repository.

```bash
git status
```

Make sure there are no uncommitted changes before pulling
the latest version of the project.

Retrieve the latest changes from GitHub.

```bash
git pull --ff-only origin main
```

If there are merge conflicts or uncommitted changes,
resolve them before continuing with the deployment.

## 6. Backend Deployment

### 6.1 Navigate to the Backend Directory

```bash
cd ~/the-buzz/The-Buzz-Backend
```

### 6.2 Build the Backend

Use Maven to compile and package the Spring Boot application.

```bash
mvn clean package
```

After the build is complete, check that the JAR file
was generated successfully.

```bash
ls target
```

### 6.3 Run the Backend

Run the generated JAR file.

```bash
java -jar target/<jar-file-name>.jar
```

Replace `<jar-file-name>` with the actual name of the
generated JAR file.

The Spring Boot application should start on its configured
port, typically port 8080.

Check the terminal output to make sure the application
starts successfully and connects to the MySQL database.

For permanent deployment, the backend should be managed
by a service so that it continues running after the SSH
session is closed.

## 7. Frontend Deployment

### 7.1 Navigate to the Frontend Directory

```bash
cd ~/the-buzz/The-Buzz-Frontend
```

### 7.2 Install Dependencies

Install the required frontend dependencies.

```bash
npm ci
```

### 7.3 Build the Frontend

Generate the production version of the React application.

```bash
npm run build
```

The production files will be generated inside the
following directory:

```text
The-Buzz-Frontend/dist/
```

### 7.4 Serve the Frontend

The contents of the dist directory must be served by
the production web server.

The web server must be configured to:

- Serve the React production files.
- Support React Router navigation.
- Forward API requests to the Spring Boot backend.
- Allow users to access the website without running
  the Vite development server.

Do not use npm run dev for permanent production deployment.

The exact web server configuration and deployment
directory must be confirmed on the Team White server.

## 8. Database Configuration

The application uses MySQL to store information about
users, DJs, shows, permissions, and other application data.

Before starting the backend, verify that:

- MySQL is running.
- The required database exists.
- The required tables exist.
- The backend database credentials are configured correctly.
- The backend can establish a connection to the database.

Database passwords and server credentials should never
be committed to GitHub.

Always back up the database before making changes to
the database structure.

## 9. API Configuration

The frontend communicates with the backend through
REST API endpoints.

For production deployment, avoid hardcoding localhost
as the backend address.

For example, instead of:

```text
http://localhost:8080/api/v1/content/audio/live
```

Use a relative API URL when a reverse proxy is configured:

```text
/api/v1/content/audio/live
```

This is important because localhost refers to the
computer of the person accessing the website, not
necessarily the university server.

## 10. Testing the Deployment

After deploying the frontend and backend, verify that
the application is working correctly.

Test the following functionality:

- Home page.
- User login and registration.
- Account management.
- Explore DJs page.
- Explore Shows page.
- Audio streaming.
- Administration functionality.
- Database connectivity.
- Frontend and backend communication.

Check the browser console for unexpected errors.

## 11. Troubleshooting

| Problem | Possible Solution |
| --- | --- |
| SSH connection fails | Verify the server address, SSH port, and VPN connection. |
| Java command not found | Verify that Java is installed. |
| Maven build fails | Check the build output and project dependencies. |
| npm build fails | Verify Node.js and install the required dependencies. |
| Port 8080 is already in use | Identify the existing backend process before restarting it. |
| Website displays a blank page | Check the browser console for React errors. |
| API requests fail | Verify that the backend is running and the API URLs are correct. |
| Database connection fails | Verify MySQL status and database credentials. |
| React routes return 404 | Check the web server's React Router fallback configuration. |

## 12. Deployment Checklist

- [ ] Connect to the university server.
- [ ] Verify that the required software is installed.
- [ ] Check the Git repository status.
- [ ] Pull the latest changes from GitHub.
- [ ] Build the Spring Boot backend.
- [ ] Verify the database configuration.
- [ ] Install frontend dependencies.
- [ ] Build the React frontend.
- [ ] Update the production frontend files.
- [ ] Restart the required services.
- [ ] Test frontend and backend communication.
- [ ] Verify that the website is working correctly.

## 13. Pending Configuration Verification

The following information must be verified before
this documentation is considered final:

- Server hostname and SSH port.
- Project directory on the server.
- Required Java version.
- Generated backend JAR file name.
- Production web server configuration.
- Frontend production directory.
- Backend service name.
- Commands for restarting production services.