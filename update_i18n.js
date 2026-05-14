const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// The replacements map
const reps = [
  ['Daily Schedule', '<span data-i18n="nav-schedule">Daily Schedule</span>'],
  ['Prospect List', '<span data-i18n="nav-prospects">Prospect List</span>'],
  ['Self Reflection', '<span data-i18n="nav-reflection">Self Reflection</span>'],
  ['Weekly Summary', '<span data-i18n="nav-weekly">Weekly Summary</span>'],
  ['<label for="current-date">Activity Date:</label>', '<label for="current-date" data-i18n="activity-date">Activity Date:</label>'],
  ['<h1 id="view-title">Daily Activity Template</h1>', '<h1 id="view-title" data-i18n="title-daily">Daily Activity Template</h1>'],
  ['<p class="subtitle">Sales Builder System</p>', '<p class="subtitle" data-i18n="subtitle">Sales Builder System</p>'],
  ['📥 Import Excel</button>', '📥 <span data-i18n="import-btn">Import Excel</span></button>'],
  ['📤 Export Excel</button>', '📤 <span data-i18n="export-btn">Export Excel</span></button>'],
  ['<button class="btn btn-primary" id="save-btn">Save Progress</button>', '<button class="btn btn-primary" id="save-btn" data-i18n="save-btn">Save Progress</button>'],
  ['<button class="btn btn-outline" id="clear-btn">Clear Day</button>', '<button class="btn btn-outline" id="clear-btn" data-i18n="clear-btn">Clear Day</button>'],
  
  // Daily Schedule Tables Headers
  ['<th rowspan="2" class="col-time">Time</th>', '<th rowspan="2" class="col-time" data-i18n="th-time">Time</th>'],
  ['<th colspan="2" class="col-combined">Name of Person or Activity Indicate A<br>(Approach), F (Field Work), O (Office)</th>', '<th colspan="2" class="col-combined" data-i18n="th-activity">Name of Person or Activity Indicate A<br>(Approach), F (Field Work), O (Office)</th>'],
  ['<th colspan="2">Approach</th>', '<th colspan="2" data-i18n="th-approach">Approach</th>'],
  ['<th colspan="2">Prospecting</th>', '<th colspan="2" data-i18n="th-prospecting">Prospecting</th>'],
  ['<th colspan="2">Selling Calls</th>', '<th colspan="2" data-i18n="th-selling">Selling Calls</th>'],
  ['<th colspan="2">Seen Calls</th>', '<th colspan="2" data-i18n="th-seen">Seen Calls</th>'],
  ['<th colspan="2">Fact-finding</th>', '<th colspan="2" data-i18n="th-fact">Fact-finding</th>'],
  ['<th rowspan="2" class="col-n_narrow">New Case<br>Opened</th>', '<th rowspan="2" class="col-n_narrow" data-i18n="th-new-case">New Case<br>Opened</th>'],
  ['<th rowspan="2" class="col-n_narrow">Closing<br>Interview</th>', '<th rowspan="2" class="col-n_narrow" data-i18n="th-closing">Closing<br>Interview</th>'],
  ['<th rowspan="2" class="col-n_narrow">Case<br>Submitted</th>', '<th rowspan="2" class="col-n_narrow" data-i18n="th-submitted">Case<br>Submitted</th>'],
  ['<th rowspan="2" class="col-n_narrow">TPC</th>', '<th rowspan="2" class="col-n_narrow" data-i18n="th-tpc">TPC</th>'],

  ['<th class="col-afo">A/F/O</th>', '<th class="col-afo" data-i18n="th-afo">A/F/O</th>'],
  ['<th class="col-activity">Activity</th>', '<th class="col-activity" data-i18n="th-act">Activity</th>'],
  ['<th>Contacts</th>', '<th data-i18n="th-contacts">Contacts</th>'],
  ['<th>Appts<br>Made</th>', '<th data-i18n="th-appts">Appts<br>Made</th>'],
  ['<th>Referred<br>Leads</th>', '<th data-i18n="th-ref">Referred<br>Leads</th>'],
  ['<th>Other<br>Leads</th>', '<th data-i18n="th-other">Other<br>Leads</th>'],
  ['<th>Night<br>Only</th>', '<th data-i18n="th-night">Night<br>Only</th>'],
  ['<th>Total<br>(Day&Night)</th>', '<th data-i18n="th-total">Total<br>(Day&Night)</th>'],
  ['<th>New</th>', '<th data-i18n="th-new">New</th>'],
  ['<th>Old</th>', '<th data-i18n="th-old">Old</th>'],
  ['<th>Full FF</th>', '<th data-i18n="th-fullff">Full FF</th>'],
  ['<th>Other</th>', '<th data-i18n="th-other-ff">Other</th>'],
  ['>Weekly Benchmark</th>', ' data-i18n="th-benchmark">Weekly Benchmark</th>'],

  // Prospect List
  ['<th>No.</th>', '<th data-i18n="th-no">No.</th>'],
  ['<th>Prospect Name</th>', '<th data-i18n="th-pname">Prospect Name</th>'],
  ['<th>Contacts<br>(Yes or No)</th>', '<th data-i18n="th-pcontact">Contacts<br>(Yes or No)</th>'],
  ['<th>Appointment Made<br>(Yes or No)</th>', '<th data-i18n="th-pappt">Appointment Made<br>(Yes or No)</th>'],

  // Reflection
  ['<h3>Today\'s Hours Worked</h3>', '<h3 data-i18n="ref-th-hours">Today\'s Hours Worked</h3>'],
  ['<th>Category</th>', '<th data-i18n="th-cat">Category</th>'],
  ['<th>Total Hours</th>', '<th data-i18n="th-thours">Total Hours</th>'],
  ['<td>Approach</td>', '<td data-i18n="td-appr">Approach</td>'],
  ['<td>Field (including Traveling)</td>', '<td data-i18n="td-field">Field (including Traveling)</td>'],
  ['<td>Office</td>', '<td data-i18n="td-office">Office</td>'],
  ['<td>Total Hours Worked</td>', '<td data-i18n="td-total">Total Hours Worked</td>'],

  ['<h3>Self-Reflection</h3>', '<h3 data-i18n="ref-title">Self-Reflection</h3>'],
  ['<p>How do you feel about your Sales Builder Activities for today?</p>', '<p data-i18n="ref-desc">How do you feel about your Sales Builder Activities for today?</p>'],
  ['<label>Strength (What Went Well):</label>', '<label data-i18n="ref-str">Strength (What Went Well):</label>'],
  ['<label>Improvement Area:</label>', '<label data-i18n="ref-improve">Improvement Area:</label>'],
  ['<label>Action Plan:</label>', '<label data-i18n="ref-action">Action Plan:</label>'],
  ['<label>Remarks:</label>', '<label data-i18n="ref-rem">Remarks:</label>'],

  // Weekly view
  ['<label style="font-weight: 500;">Select Week (Pick any day):</label>', '<label style="font-weight: 500;" data-i18n="w-select">Select Week (Pick any day):</label>'],
  ['<th rowspan="2" class="col-time">Day</th>', '<th rowspan="2" class="col-time" data-i18n="th-day">Day</th>'],
  ['<h3>Weekly Hours Worked</h3>', '<h3 data-i18n="w-hours">Weekly Hours Worked</h3>'],
  ['<td>Total Weekly Hours</td>', '<td data-i18n="w-thours">Total Weekly Hours</td>']
];

reps.forEach(r => {
  html = html.split(r[0]).join(r[1]);
});

// Add language button to header-actions
html = html.replace(
  '<button class="btn btn-outline" id="import-btn"',
  '<button class="btn btn-outline" id="lang-btn" style="margin-right:24px;">🌐 中文</button>\n                    <button class="btn btn-outline" id="import-btn"'
);

fs.writeFileSync('index.html', html, 'utf8');
console.log("Updated index.html");
