---
# New post. Layout, byline, related posts and archive listing are generated to match the existing site.
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
date: {{ .Date }}
url: /news/{{ .File.ContentBaseName }}/        # final address on the site
entry: post                                    # needed for archives, feeds and the sitemap
legacy_id: 900000                              # any unique number (used as the ID in the feed)
category: [news]                               # category slugs, e.g. news, grants-fundraising
tag: []
author: [thesciencetalk]
description: ""                                # meta description
featured_image: ""                             # e.g. /images/2026/12/my-image.webp
draft: true
---

Write the post here (Markdown or HTML).
