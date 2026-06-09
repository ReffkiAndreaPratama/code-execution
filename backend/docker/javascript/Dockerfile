# Minimal Node.js sandbox image
FROM node:20-alpine

# Remove package managers and shells that could be abused
RUN apk del --no-cache apk-tools && \
    rm -rf /var/cache/apk/*

# Create sandbox directory
RUN mkdir -p /sandbox && chmod 555 /sandbox

# Drop to nobody
USER nobody

WORKDIR /tmp
