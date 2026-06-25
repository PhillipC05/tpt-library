# Administrator Guide

Guide for library administrators managing the TPT Library system.

## System Administration

### User Management
- Create staff accounts with appropriate roles
- Assign permissions based on job functions
- Deactivate accounts when staff leave

### Roles
- **PATRON**: Can search catalog, place holds, manage own account
- **LIBRARIAN**: Full circulation, catalog, patron, and report access
- **ADMINISTRATOR**: Full system access including settings and user management

### Branch Management
Configure branches, locations, and shelves:
1. Go to Settings → Branches
2. Add or edit branch locations
3. Configure shelf ranges for each branch

## Policy Configuration

### Loan Policies
Configure loan periods by format:
- Loan days (how long items can be checked out)
- Renewals allowed
- Renewal period length

### Fine Policies
Configure fines by format:
- Daily rate (per day overdue)
- Maximum fine cap

### Notification Settings
Configure email templates and SMTP:
- Hold available notifications
- Due soon reminders
- Overdue notices
- Event confirmations and reminders

## Operations

### Monitoring
- Review daily circulation reports
- Monitor outstanding fines
- Track hold fulfillment rates
- Review event registration numbers

### Data Management
- Import catalog records via CSV
- Export data for reporting
- Manage digital asset uploads
- Configure search indexing

## Security

### Access Control
- Review user roles regularly
- Use principle of least privilege
- Audit access logs periodically

### Backups
- Automated backups run daily
- Test restore procedures quarterly
- Store backup encryption keys securely

### SSL/TLS
- Ensure HTTPS is configured
- Monitor certificate expiration
- Renew certificates before expiry
