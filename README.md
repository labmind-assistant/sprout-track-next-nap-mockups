# Sprout Track next-nap mockups

Put the original standalone mockup at `site/index.html`. The Docker build requires this file and serves it at `/`.

Run `python3 -m http.server 8080 --directory site` for local browser review. Run `python3 -m unittest discover -s tests/acceptance` to check static serving with fixture HTML.

For the first Fly.io deployment, create the dedicated preview app in the personal organization with `fly apps create sprout-track-next-nap-mockups --org personal`. Run `fly deploy` from the checkout and verify that the public HTTPS response matches `site/index.html`.
