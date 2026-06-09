# Minimal Python sandbox image
FROM python:3.12-slim

# Remove package manager tools to reduce attack surface
RUN apt-get purge -y --auto-remove wget curl && \
    rm -rf /var/lib/apt/lists/*

# Create a non-root user
RUN groupadd -g 65534 nobody-group 2>/dev/null || true && \
    useradd -u 65534 -g 65534 -s /sbin/nologin -M sandbox 2>/dev/null || true

# Sandbox directory (code is mounted here read-only at runtime)
RUN mkdir -p /sandbox && chmod 555 /sandbox

# Drop to nobody at runtime (also enforced by docker run --user)
USER 65534:65534

WORKDIR /tmp
