# Sprout Track next-nap mockups

## Toolset

Python standard-library HTTP server in a Docker image. Run acceptance tests with `python3 -m unittest discover -s tests/acceptance`.

## Tickets

GitHub Issues.

## Security

Run `.agents/umb/scripts/gitleaks-staged.sh` before committing. The pre-commit hook repeats the scan.

## Merge

merge: judge
human_test: site/index.html
acceptance: tests/acceptance/*
ci: github-actions

## Deploy

Fly.io standalone preview in the personal organization. App `sprout-track-next-nap-mockups`, region `iad`, health path `/`. Deploy with `fly` (Fly.io CLI, already signed in on this box).
