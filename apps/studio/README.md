# Studio

The portfolio, service pages, project brief flow and client portal. The artwork and motion system live alongside the HTML pages.

Run `python3 -m http.server 8001 --bind 127.0.0.1` and visit http://127.0.0.1:8001 for a static preview. Open HTML files directly by path on this server. Clean URLs and the portal API require Pages routing.

For a sandbox portal, create a separate Cloudflare D1 database, apply schema.sql to the empty database, and bind it as CLIENTS in Pages. The worker serves same-origin API calls. Accounts start without staff privileges. Use fictional data. Project enquiries do not collect payments.

Contact details and outbound links have been replaced with placeholders. Portfolio images use sample shapes. Review all public text, policies, prices and destination links before hosting.
