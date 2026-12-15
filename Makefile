# Project Pages URL: https://storycorps.github.io/storycorps-x-mic/
BASE_PATH ?= /storycorps-x-mic

.PHONY: github

github:
	BASE_PATH=$(BASE_PATH) npm run build
	rm -rf docs
	cp -r build docs
	touch docs/.nojekyll
	git add -A
	git commit -m "update github pages"
	git push -u origin HEAD
