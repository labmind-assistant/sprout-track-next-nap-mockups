FROM python:3.12-alpine

WORKDIR /srv/mockups
COPY --chmod=0644 site/index.html ./index.html

USER 65534:65534
CMD ["python3", "-m", "http.server", "8080"]
