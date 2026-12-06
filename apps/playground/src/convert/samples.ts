// Ready-made layouts for the demo's "Try a sample" buttons, so it works with no AI quota left.
// "Analytics home" is what Gemini returned for a real analytics dashboard screenshot
// (brand and account names dropped by the prompt); the other two are written by hand.

import { normalizeLayout } from "../../../convert-api/layout-schema.mjs";
import type { Layout } from "../../../convert-api/layout-schema.mjs";

const RAW = [
  {
    "id": "analytics",
    "label": "Analytics home",
    "layout": {
      "product": "Analytics",
      "title": "Home",
      "nav": {
        "items": [
          "Home",
          "Reports",
          "Explore",
          "Advertising"
        ],
        "active": 0
      },
      "sections": [
        {
          "title": "",
          "blocks": [
            {
              "type": "kpis",
              "title": "",
              "span": 2,
              "items": [
                {
                  "label": "Active users",
                  "value": "477",
                  "delta": "0.4%",
                  "trend": "down"
                },
                {
                  "label": "Views",
                  "value": "0",
                  "delta": "-",
                  "trend": "flat"
                },
                {
                  "label": "New users",
                  "value": "478",
                  "delta": "0.2%",
                  "trend": "up"
                },
                {
                  "label": "Event count",
                  "value": "1.6k",
                  "delta": "0.7%",
                  "trend": "up"
                }
              ],
              "labels": [
                "30 Nov",
                "01 Dec",
                "02",
                "03",
                "04",
                "05",
                "06"
              ],
              "series": [
                {
                  "name": "Last 7 days",
                  "dashed": false,
                  "points": [
                    120,
                    115,
                    118,
                    105,
                    125,
                    110,
                    100
                  ]
                },
                {
                  "name": "Previous period",
                  "dashed": true,
                  "points": [
                    110,
                    112,
                    115,
                    100,
                    120,
                    105,
                    95
                  ]
                }
              ]
            },
            {
              "type": "stat",
              "title": "ACTIVE USERS IN LAST 30 MINUTES",
              "span": 1,
              "value": "0",
              "caption": "ACTIVE USERS PER MINUTE"
            }
          ]
        },
        {
          "title": "Recently accessed",
          "blocks": [
            {
              "type": "empty",
              "title": "",
              "span": 3,
              "text": "Reports and pages that you've recently visited will appear here."
            }
          ]
        },
        {
          "title": "Suggested for you",
          "blocks": [
            {
              "type": "list",
              "title": "Active users by Country ID",
              "span": 1,
              "columns": [
                "COUNTRY",
                "ACTIVE USERS"
              ],
              "items": [
                {
                  "label": "India",
                  "value": "100",
                  "delta": "9.9%",
                  "trend": "down"
                },
                {
                  "label": "United States",
                  "value": "66",
                  "delta": "83.3%",
                  "trend": "up"
                },
                {
                  "label": "Indonesia",
                  "value": "27",
                  "delta": "12.5%",
                  "trend": "up"
                },
                {
                  "label": "Pakistan",
                  "value": "25",
                  "delta": "38.9%",
                  "trend": "up"
                },
                {
                  "label": "Brazil",
                  "value": "21",
                  "delta": "0.0%",
                  "trend": "flat"
                },
                {
                  "label": "United Kingdom",
                  "value": "13",
                  "delta": "44.4%",
                  "trend": "up"
                },
                {
                  "label": "Germany",
                  "value": "10",
                  "delta": "25.0%",
                  "trend": "up"
                }
              ]
            },
            {
              "type": "empty",
              "title": "Views by Page title and scree...",
              "span": 1,
              "text": "No data available"
            },
            {
              "type": "list",
              "title": "Active users by Town/City",
              "span": 1,
              "columns": [
                "TOWN/CITY",
                "ACTIVE USERS"
              ],
              "items": [
                {
                  "label": "Bengaluru",
                  "value": "14",
                  "delta": "16.7%",
                  "trend": "up"
                },
                {
                  "label": "Karachi",
                  "value": "10",
                  "delta": "42.9%",
                  "trend": "up"
                },
                {
                  "label": "Hyderabad",
                  "value": "7",
                  "delta": "22.2%",
                  "trend": "down"
                },
                {
                  "label": "Ahmedabad",
                  "value": "5",
                  "delta": "44.4%",
                  "trend": "down"
                },
                {
                  "label": "Mumbai",
                  "value": "7",
                  "delta": "16.7%",
                  "trend": "up"
                },
                {
                  "label": "Chennai",
                  "value": "3",
                  "delta": "62.5%",
                  "trend": "down"
                },
                {
                  "label": "Jakarta",
                  "value": "7",
                  "delta": "133.3%",
                  "trend": "up"
                }
              ]
            }
          ]
        }
      ]
    }
  },
  {
    "id": "sales",
    "label": "Sales overview",
    "layout": {
      "product": "Sales",
      "title": "Revenue overview",
      "nav": {
        "items": [
          "Overview",
          "Deals",
          "Customers",
          "Forecast",
          "Reports"
        ],
        "active": 0
      },
      "sections": [
        {
          "title": "",
          "blocks": [
            {
              "type": "kpis",
              "title": "",
              "span": 3,
              "items": [
                {
                  "label": "Revenue",
                  "value": "$84.2k",
                  "delta": "+12.4%",
                  "trend": "up"
                },
                {
                  "label": "New deals",
                  "value": "128",
                  "delta": "+8.1%",
                  "trend": "up"
                },
                {
                  "label": "Win rate",
                  "value": "31%",
                  "delta": "-2.3%",
                  "trend": "down"
                },
                {
                  "label": "Avg deal",
                  "value": "$658",
                  "delta": "+4.0%",
                  "trend": "up"
                }
              ],
              "labels": [
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec"
              ],
              "series": [
                {
                  "name": "This year",
                  "dashed": false,
                  "points": [
                    52,
                    58,
                    55,
                    61,
                    66,
                    63,
                    70,
                    74,
                    72,
                    79,
                    81,
                    84
                  ]
                },
                {
                  "name": "Last year",
                  "dashed": true,
                  "points": [
                    45,
                    47,
                    50,
                    49,
                    53,
                    56,
                    55,
                    58,
                    60,
                    62,
                    64,
                    66
                  ]
                }
              ]
            }
          ]
        },
        {
          "title": "Pipeline",
          "blocks": [
            {
              "type": "bar",
              "title": "Deals by stage",
              "span": 2,
              "labels": [
                "Lead",
                "Qualified",
                "Demo",
                "Proposal",
                "Negotiation",
                "Won"
              ],
              "values": [
                420,
                260,
                180,
                120,
                74,
                41
              ]
            },
            {
              "type": "donut",
              "title": "Revenue by region",
              "span": 1,
              "slices": [
                {
                  "label": "Europe",
                  "value": 38
                },
                {
                  "label": "North America",
                  "value": 31
                },
                {
                  "label": "Asia Pacific",
                  "value": 22
                },
                {
                  "label": "Other",
                  "value": 9
                }
              ]
            }
          ]
        },
        {
          "title": "Recent deals",
          "blocks": [
            {
              "type": "table",
              "title": "Latest closed deals",
              "span": 3,
              "columns": [
                "Company",
                "Owner",
                "Stage",
                "Value"
              ],
              "rows": [
                [
                  "Northwind Labs",
                  "Sales team A",
                  "Won",
                  "$12,400"
                ],
                [
                  "Blue Harbor",
                  "Sales team B",
                  "Negotiation",
                  "$8,900"
                ],
                [
                  "Atlas Freight",
                  "Sales team A",
                  "Proposal",
                  "$6,150"
                ],
                [
                  "Kestrel Studio",
                  "Sales team C",
                  "Won",
                  "$4,700"
                ],
                [
                  "Orbit Foods",
                  "Sales team B",
                  "Demo",
                  "$3,200"
                ]
              ]
            }
          ]
        }
      ]
    }
  },
  {
    "id": "support",
    "label": "Help desk",
    "layout": {
      "product": "Support",
      "title": "Help desk",
      "nav": {
        "items": [
          "Inbox",
          "Tickets",
          "Customers",
          "Knowledge base",
          "Insights"
        ],
        "active": 4
      },
      "sections": [
        {
          "title": "",
          "blocks": [
            {
              "type": "stat",
              "title": "Open tickets",
              "span": 1,
              "value": "214",
              "caption": "38 waiting more than 24 hours"
            },
            {
              "type": "stat",
              "title": "First reply",
              "span": 1,
              "value": "1h 42m",
              "caption": "Median this week, target 2h"
            },
            {
              "type": "stat",
              "title": "Satisfaction",
              "span": 1,
              "value": "94%",
              "caption": "From 612 ratings"
            }
          ]
        },
        {
          "title": "Volume",
          "blocks": [
            {
              "type": "line",
              "title": "Tickets per day",
              "span": 2,
              "value": "1,284",
              "labels": [
                "Mon",
                "Tue",
                "Wed",
                "Thu",
                "Fri",
                "Sat",
                "Sun"
              ],
              "series": [
                {
                  "name": "Created",
                  "dashed": false,
                  "points": [
                    210,
                    236,
                    198,
                    244,
                    226,
                    88,
                    82
                  ]
                },
                {
                  "name": "Solved",
                  "dashed": false,
                  "points": [
                    190,
                    228,
                    214,
                    232,
                    240,
                    96,
                    84
                  ]
                }
              ]
            },
            {
              "type": "list",
              "title": "Top topics",
              "span": 1,
              "columns": [
                "Topic",
                "Tickets"
              ],
              "items": [
                {
                  "label": "Billing",
                  "value": "312",
                  "delta": "+6%",
                  "trend": "up"
                },
                {
                  "label": "Login issues",
                  "value": "244",
                  "delta": "-12%",
                  "trend": "down"
                },
                {
                  "label": "Exports",
                  "value": "181",
                  "delta": "+3%",
                  "trend": "up"
                },
                {
                  "label": "Integrations",
                  "value": "122",
                  "delta": "0%",
                  "trend": "flat"
                },
                {
                  "label": "Mobile app",
                  "value": "96",
                  "delta": "+9%",
                  "trend": "up"
                }
              ]
            }
          ]
        },
        {
          "title": "Escalations",
          "blocks": [
            {
              "type": "empty",
              "title": "Escalated today",
              "span": 3,
              "text": "Nothing is escalated right now."
            }
          ]
        }
      ]
    }
  }
];

export const SAMPLES: { id: string; label: string; layout: Layout }[] = RAW.map((s) => ({ ...s, layout: normalizeLayout(s.layout) }));
