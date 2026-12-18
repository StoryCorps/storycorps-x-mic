# Custom domain serves the site at the root (not /storycorps-x-mic/).
# Override for the github.io project URL: make github BASE_PATH=/storycorps-x-mic
BASE_PATH ?=
CUSTOM_DOMAIN ?= sharedpurpose.storycorps.org

.PHONY: github

github:
	BASE_PATH=$(BASE_PATH) npm run build
	rm -rf docs
	cp -r build docs
	touch docs/.nojekyll
	printf '%s\n' "$(CUSTOM_DOMAIN)" > docs/CNAME
	git add -A
	git commit -m "update github pages"
	git push -u origin HEAD
