# IMD Jaipur – Weather Warning Display System

## Project Overview

The Weather Warning Display System is a web-based application developed for the India Meteorological Department (IMD), Jaipur, to display weather warnings, alerts, and forecasts through images on a digital screen.

The main purpose of this project is to provide timely weather information to the public through a centralized display system, while allowing authorized users to manage weather warning images.

## Key Features

- **Weather Warning Display:** Displays weather warnings and alerts through images on a public screen.
- **User Registration:** Users can register by providing their required details and completing email verification.
- **Admin Approval:** After registration, a request is sent to the admin. Users can log in only after receiving admin approval.
- **Permission-Based Dashboard:** Dashboard features and functionalities are accessible according to the permissions assigned to each user.
- **Category Management:** Authorized users can create and manage weather warning categories.
- **Image Upload:** Users must select a category before uploading weather warning images.
- **Automatic Image Expiration:** Uploaded images remain available for 24 hours and are automatically removed after expiration.

## Application Workflow

1. The user registers on the portal.
2. A registration request is sent to the admin for approval.
3. Once approved, the user can log in to the system.
4. Dashboard features are displayed according to the assigned permissions.
5. The authorized user selects a category and uploads weather warning images.
6. Uploaded images are displayed on the public weather warning screen.
7. Images are automatically removed after 24 hours.

## Technology Stack

- **Frontend:** Next.js, React.js, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT and Email OTP Verification
- **Task Scheduling:** Node Cron
- **Deployment:** Vercel and Render

