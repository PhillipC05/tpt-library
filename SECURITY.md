# Security Policy

## Supported Versions

Because TPT Library is currently pre-1.0, security updates are provided for the latest development version.

## Reporting a Vulnerability

Please report security vulnerabilities privately to the maintainers.

Include:

- A description of the vulnerability
- Steps to reproduce
- Affected versions
- Potential impact
- Suggested fix, if known

Do not open a public issue for active security vulnerabilities.

## Security Expectations

Contributors should:

- Validate user input
- Avoid storing secrets in source code
- Keep dependencies updated
- Use parameterized database queries through Prisma
- Respect role-based access controls
- Avoid exposing patron data unnecessarily