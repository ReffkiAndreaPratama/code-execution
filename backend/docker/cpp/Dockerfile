# Minimal C++ sandbox image with GCC
FROM gcc:13-bookworm

# Remove unnecessary tools
RUN apt-get purge -y --auto-remove curl wget && \
    rm -rf /var/lib/apt/lists/*

# Create sandbox directory
RUN mkdir -p /sandbox && chmod 555 /sandbox

# Drop to nobody
USER nobody

WORKDIR /tmp
