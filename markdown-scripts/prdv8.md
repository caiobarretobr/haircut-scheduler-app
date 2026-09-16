# Product Requirements Document (PRD v8)

## Product Overview
PRD v8 extends Barber GS with two user-facing scheduling improvements:

1. the ability to reschedule existing booked services and monthly-plan attendances; and
2. a refinement to the booking time selector so that past hours for the current day are no longer displayed as available.

The current product already supports online booking, monthly plans, admin management, availability checks, and WhatsApp/Web Push notifications. This version focuses on improving flexibility for both clients and the barber when a confirmed schedule needs to change.

## Source Requirement
This PRD is based on the changes documented in `modifications.md`.

## Goals
- Allow the barber/admin to reschedule an already confirmed single appointment from the barber panel.
- Allow clients and the barber/admin to reschedule an already confirmed attendance inside a monthly plan.
- Preserve the existing booking and plan-management experience while making date changes easier.
- Improve the time selection experience so that the current day does not show outdated morning slots as available after midday.
- Keep the solution aligned with the current architecture, using the existing scheduling and availability rules.

## Non-Goals
- Do not redesign the full booking flow or replace the current booking UI entirely.
- Do not introduce a new backend service if the existing appointment/plan logic can be extended safely.
- Do not change the core pricing, plan rules, or notification model unless required for rescheduling.
- Do not make the editing flow available for unrelated historical records that are already completed or canceled.

## Target Users
- Clients who book a single haircut/service and later need to change the scheduled date.
- Clients with monthly plans who need to reschedule one of their planned attendances.
- Barber/admin users who need to manage appointments and plan dates directly from the admin panel.
- Developers maintaining the scheduling workflow and availability logic.

## Functional Requirements

### FR1 - Edit Existing Single Appointment Dates
- In the barber/admin panel, each confirmed single appointment must expose an "Edit date" action.
- When the barber selects this action, the system must allow the appointment to be moved to a different date.
- The rescheduling flow must confirm the change before it is saved.
- The updated date must be validated against the same availability rules used for new bookings.
- If the requested date/time is unavailable due to conflict or blocking, the system must show a clear error and keep the original schedule unchanged.

### FR2 - Edit Existing Monthly Plan Attendances
- In each monthly plan, every already scheduled attendance date must expose an "Edit date" action.
- The client must be able to reschedule one of their own confirmed plan attendances.
- The barber/admin must also be able to reschedule any confirmed attendance in a monthly plan from the barber panel.
- The flow must allow the attendance to be moved to a different valid date.
- The system must preserve the plan ownership and other plan data while updating only the selected attendance.

### FR3 - Rescheduling Validation and Conflict Prevention
- Rescheduling must respect existing business rules such as:
  - unavailable dates and time slots;
  - blocked periods;
  - existing appointments or plan attendances already occupying the same slot.
- The system must prevent double-booking and must reject invalid reschedules gracefully.
- When a change succeeds, the updated schedule must be reflected immediately in the admin and client views where applicable.

### FR4 - Booking Time Selector Improvement
- In the booking flow, the time selector must no longer show hours from the morning of the current day once the current time has passed midday.
- The system should remove only the past morning time slots for the current date.
- Future dates must continue to show their normal available time slots without any change.
- This behavior must apply consistently to both single-service booking and monthly-plan attendance scheduling.

### FR5 - User Experience Consistency
- The new edit actions must be discoverable and clearly labeled.
- The edit workflow must be simple and consistent with the existing scheduling interface.
- Success and error messages must be clear and localized in Portuguese.
- Existing admin workflows such as listing appointments, finishing services, blocking dates, and viewing reports must continue to work without regression.

## Data Requirements

### Appointment Schedule Item
Each appointment must support:
- appointment ID;
- client name;
- service;
- scheduled date;
- scheduled time;
- current status;
- optional reschedule history or metadata.

### Monthly Plan Attendance
Each plan attendance must support:
- plan ID;
- attendance item ID;
- assigned date;
- assigned time;
- completion state;
- ownership information;
- reschedule metadata if the date changes.

### Availability State
Availability calculations must continue to reflect:
- existing appointments;
- plan attendances;
- blocked periods;
- time-slot availability per date.

## API Requirements

### Appointment Reschedule API
- The backend must expose the ability to update an existing appointment date/time through the existing appointment endpoints.
- The action must validate the new requested slot before applying the change.
- The API must return a clear success or error response.

### Plan Attendance Reschedule API
- The backend must expose the ability to update an existing attendance inside a monthly plan.
- The update must be limited to the selected attendance and must not affect other plan items.
- The API must validate conflicts, blocked periods, and invalid dates before saving changes.

### Availability API
- The availability endpoint must continue to provide the correct slots for each date.
- The logic must ensure that the current day does not expose outdated morning slots once the day has advanced past the relevant cutoff.

## Technical Requirements
- Frontend: React, Vite, Material UI, JavaScript.
- Backend: Vercel serverless functions.
- Database: Firebase Firestore.
- Availability logic: must remain centralized and reusable.
- Localization: all new user-facing text must be in Portuguese.
- Security: rescheduling actions must remain protected by the existing admin/client authorization model.

## Acceptance Criteria
- A barber/admin can reschedule a confirmed single appointment from the admin panel.
- A client or barber/admin can reschedule a confirmed attendance from a monthly plan.
- The system blocks invalid reschedules and prevents conflicts.
- The booking UI no longer shows outdated morning time slots for the current day after midday.
- Existing scheduling and admin management flows remain functional without breaking the current experience.
