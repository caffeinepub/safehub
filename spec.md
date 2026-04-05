# SafeHub

## Current State
New project. Only scaffolded files exist (empty Motoko actor, empty frontend).

## Requested Changes (Diff)

### Add
- Multi-user community platform with authentication (ICP identity-based)
- Post creation: users can create text posts with a title and body
- Real-time likes system: users can like/unlike posts
- Report system: users can report posts/content for review
- Admin panel: admins can view reports, manage users, delete posts, and promote/demote admins
- Role-based access control: regular users vs admins
- Dark neon glassmorphism UI theme

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Select `authorization` component for role-based access (user/admin roles)
2. Generate Motoko backend with:
   - Post management (create, read, delete)
   - Like system (like/unlike, count)
   - Report system (submit report, list reports for admin)
   - Admin operations (promote/demote users, delete posts, manage reports)
3. Build React frontend with:
   - Auth login/logout via ICP identity
   - Feed page showing all posts with like buttons
   - Create post form
   - Report modal for flagging content
   - Admin panel page (reports list, user management, post moderation)
   - Dark neon glassmorphism design (dark backgrounds, glowing neon accents, frosted glass panels)
