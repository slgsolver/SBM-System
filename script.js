document.addEventListener('DOMContentLoaded', () => {

    // ---- 0. Translation Setup (i18n) ----
    const dict = {
        "Daily Schedule": "每日活动表", "Prospect List": "准客户名单", "Hours Worked & Self-Reflection": "复盘与分析", 
        "Weekly Activity Summary": "每周活动汇总", "Activity Date:": "当前活动日期:", "Select Date...": "请选择日期...",
        "Daily Activity Template": "每日活动量报表", "Sales Builder System": "Sales Builder 智能系统",
        "📥 Import Excel": "📥 导入本地 Excel", "📤 Export Excel": "📤 导出为 Excel",
        "Save Progress": "保存今日进度", "Clear Day": "清空当日活动", "Toggle Language": "切换语言",
        "Time": "时间", "Name of Person or Activity Indicate A": "请说明您的活动类型/对象：", 
        "(Approach), F (Field Work), O (Office)": "A(初次接触), F(外勤展业见客), O(办公室)", "Approach": "接触 Approach", 
        "Prospecting": "准客户开拓", "Selling Calls": "销售面谈", "Seen Calls": "会见人数", 
        "Fact-finding": "事实探寻 (FF)", "New Case": "开发", "Opened": "新保单", "Closing": "促成", 
        "Interview": "签单面谈", "Case": "递交", "Submitted": "保单申请", "TPC": "首年保费 TPC", 
        "A/F/O": "A/F/O", "Activity": "活动详情", "Contacts": "成功联系", "Appts": "成功", "Made": "预约", 
        "Referred": "转介绍", "Leads": "名单", "Other": "其他", "Night": "晚间", "Only": "拜访活动", "Total": "合计", 
        "(Day&Night)": "(全天总计)", "New": "新客户", "Old": "老客户", "Full FF": "完整版", 
        "Weekly Benchmark": "标准每周活动量标杆", "No.": "编号", "Prospect Name": "本周准客户姓名", 
        "(Yes or No)": "(是/否)", "Appointment Made": "是否成功邀约", "Today's Hours Worked": "今日工时统计", 
        "Category": "工作类别", "Total Hours": "总时长(小时)", "Field (including Traveling)": "外勤展业 (包括交通路程)", 
        "Office": "办公室处理杂务", "Total Hours Worked": "当日总计工作时数", "Self-Reflection": "执行复盘与行动反思", 
        "How do you feel about your Sales Builder Activities for today?": "简单总结一下您今天的活动系统执行情况如何？", 
        "Strength (What Went Well):": "亮点优势 (做得好的地方):", "Improvement Area:": "表现不足 (需改进空间):", 
        "Action Plan:": "明日行动计划方案:", "Remarks:": "补充备注说明:", "Select Week (Pick any day):": "请选择任意一天以生成全周周报:", 
        "Day": "星期", "Weekly Hours Worked": "全周总工时统计分析", "Total Weekly Hours": "全周七日总小时数", 
        "Weekly Total": "当周活动量汇总结果", "Monday": "星期一", "Tuesday": "星期二", "Wednesday": "星期三", 
        "Thursday": "星期四", "Friday": "星期五", "Saturday": "星期六", "Sunday": "星期日",
        "Recruitment Record": "组织增员进度记录", "Career": "事业说明面谈", "Presentation (1 to 1)": "(一对一面谈)",
        "Invite to ABYB": "邀约创客活动", "GBYB /meet Leader": "或其他活动/面见主管", "Contract": "成功面签入职",
        "SBM for Moderator": "SBM 总监管理视图", "Sales Builder for Quantum Leap in Sales": "Sales Builder 业务飞跃系统",
        "Agent Name": "业务员姓名", "📄 Export PDF": "📄 生成 PDF 报表",
        "Agent Name:": "业务员姓名:", "🔄 Pull Agent Data": "🔄 提取业务员数据"
    };

    // Build reverse dictionary for Zh -> En
    const dictRev = Object.keys(dict).reduce((acc, key) => { acc[dict[key]] = key; return acc; }, {});

    let currentLang = localStorage.getItem('sbm_lang') || 'en';

    function walkNodes(node) {
        if (node.tagName === 'SCRIPT') return;
        if(node.hasAttribute && node.hasAttribute('placeholder')) {
            let pOriginal = node.getAttribute('placeholder');
            if(currentLang === 'zh' && dict[pOriginal]) node.setAttribute('placeholder', dict[pOriginal]);
            else if(currentLang === 'en' && dictRev[pOriginal]) node.setAttribute('placeholder', dictRev[pOriginal]);
        }
        if (node.nodeType === Node.TEXT_NODE) {
            let text = node.nodeValue.trim();
            if (text) {
                if(currentLang === 'zh' && dict[text]) {
                    node.nodeValue = node.nodeValue.replace(text, dict[text]);
                } else if(currentLang === 'en' && dictRev[text]) {
                    node.nodeValue = node.nodeValue.replace(text, dictRev[text]);
                }
            }
        } else {
            node.childNodes.forEach(walkNodes);
        }
    }

    function applyLanguage() {
        walkNodes(document.body);
        const langBtn = document.getElementById('lang-btn');
        if(langBtn) {
            langBtn.textContent = currentLang === 'zh' ? '🌐 English' : '🌐 中文';
        }
    }

    const langBtn = document.getElementById('lang-btn');
    if(langBtn) {
        langBtn.addEventListener('click', () => {
            currentLang = currentLang === 'en' ? 'zh' : 'en';
            localStorage.setItem('sbm_lang', currentLang);
            applyLanguage();
            loadWeeklyData(document.getElementById('week-picker')._flatpickr?.selectedDates[0] || new Date());
        });
    }

    applyLanguage();

    // ---- 1. Navigation ----
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view-section');
    const viewTitle = document.getElementById('view-title');

    const viewTitles = {
        'schedule-view': 'Daily Activity Template',
        'prospects-view': 'Prospect List',
        'reflection-view': 'Hours Worked & Self-Reflection',
        'weekly-view': 'Weekly Activity Summary',
        'moderator-view': 'SBM for Moderator'
    };

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            views.forEach(view => {
                view.classList.remove('active-view');
                view.classList.add('hidden-view');
            });
            const target = item.getAttribute('data-target');
            document.getElementById(target).classList.remove('hidden-view');
            document.getElementById(target).classList.add('active-view');
            viewTitle.textContent = viewTitles[target];

            if (target === 'moderator-view' && typeof pullAllAgentData === 'function') {
                pullAllAgentData();
            }
        });
    });

    // ---- 2. Generate Schedule Table Rows (07:00am - 11:00pm) ----
    const scheduleBody = document.getElementById('schedule-body');
    const times = [
        '07:00am', '08:00am', '09:00am', '10:00am', '11:00am', '12:00pm', 
        '01:00pm', '02:00pm', '03:00pm', '04:00pm', '05:00pm', '06:00pm', 
        '07:00pm', '08:00pm', '09:00pm', '10:00pm', '11:00pm'
    ];
    const scheduleCols = [
        'afo', 'activity', 'c_contact', 'c_appt', 'p_ref', 'p_other', 
        's_night', 's_total', 'sc_new', 'sc_old', 'f_full', 'f_other', 
        'nc_open', 'ci_close', 'cs_submit', 'tpc',
        'r_leads', 'r_appr', 'r_pres', 'r_inv', 'r_contr'
    ];

    times.forEach(time => {
        const tr = document.createElement('tr');
        let html = `<td class="col-time">${time}</td>`;
        scheduleCols.forEach(col => {
            if (col === 'afo') {
                html += `
                <td>
                    <select class="cell-input" data-time="${time}" data-col="${col}">
                        <option value=""></option>
                        <option value="A">A</option>
                        <option value="F">F</option>
                        <option value="O">O</option>
                    </select>
                </td>`;
            } else if (col === 'activity') {
                html += `<td class="col-activity"><input type="text" class="cell-input" data-time="${time}" data-col="${col}"></td>`;
            } else {
                html += `<td><input type="number" min="0" class="cell-input" data-time="${time}" data-col="${col}"></td>`;
            }
        });
        tr.innerHTML = html;
        scheduleBody.appendChild(tr);
    });

    // ---- 3. Generate Prospect List (1 to 20) ----
    const col1 = document.getElementById('prospect-col-1');
    const col2 = document.getElementById('prospect-col-2');
    for (let i = 1; i <= 20; i++) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="idx-col">${i}</td>
            <td><input type="text" class="cell-input prospect-input text-left" data-p-id="${i}" data-p-col="name"></td>
            <td>
                <select class="cell-input prospect-input" data-p-id="${i}" data-p-col="contact">
                    <option value=""></option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                </select>
            </td>
            <td>
                <select class="cell-input prospect-input" data-p-id="${i}" data-p-col="appt">
                    <option value=""></option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                </select>
            </td>
        `;
        if (i <= 10) col1.appendChild(row);
        else col2.appendChild(row);
    }

    // ---- 4. Auto calculation for Total Hours ----
    const hrsInputs = document.querySelectorAll('.metric-input');
    const totalHrsEl = document.getElementById('hours-total');

    function calculateTotalHours() {
        let total = 0;
        hrsInputs.forEach(input => {
            const val = parseFloat(input.value) || 0;
            total += val;
        });
        if(totalHrsEl) totalHrsEl.textContent = total.toFixed(1);
    }

    hrsInputs.forEach(input => {
        input.addEventListener('input', calculateTotalHours);
    });

    // ---- 5. State Management (LocalStorage) ----
    const dateInput = document.getElementById('current-date');
    const agentInput = document.getElementById('agent-selector-name');
    const saveBtn = document.getElementById('save-btn');
    const clearBtn = document.getElementById('clear-btn');
    const toast = document.getElementById('toast');

    flatpickr(dateInput, {
        dateFormat: "d/m/Y",
        defaultDate: "today",
        onChange: function() {
            loadData();
        }
    });

    function getStorageKey() {
        const agent = agentInput ? agentInput.value.trim() : 'default';
        const date = dateInput ? dateInput.value : 'today';
        return `sbm_data_${agent}_${date}`;
    }

    function updateAgentList(newName) {
        let list = JSON.parse(localStorage.getItem('sbm_agent_names') || '[]');
        
        // Add default names if list is empty
        const defaultNames = ["Sim Lip Geap", "See Qi Yang"];
        defaultNames.forEach(name => {
            if (!list.includes(name)) list.push(name);
        });

        if (newName && newName.trim() !== '' && !list.includes(newName.trim())) {
            list.push(newName.trim());
        }
        
        localStorage.setItem('sbm_agent_names', JSON.stringify(list));
        
        const datalist = document.getElementById('agent-list');
        if (datalist) {
            datalist.innerHTML = list.map(name => `<option value="${name}">`).join('');
        }
    }

    // Load last used agent name
    if(agentInput) {
        agentInput.value = localStorage.getItem('sbm_last_agent') || '';
        updateAgentList(); // Populate initial datalist

        agentInput.addEventListener('change', () => {
            const name = agentInput.value.trim();
            localStorage.setItem('sbm_last_agent', name);
            updateAgentList(name); // Add to history
            loadData();
            // Also refresh weekly view if it's currently selected
            const picker = document.getElementById('week-picker');
            const d = picker?._flatpickr ? picker._flatpickr.selectedDates[0] : new Date();
            loadWeeklyData(d || new Date());
        });
    }

    function saveModeratorNames() {
        const names = [];
        for(let i=1; i<=12; i++) {
            const field = document.querySelector(`.mod-name-field[data-agent="${i}"]`);
            if(field) names.push(field.value.trim());
        }
        localStorage.setItem('sbm_mod_agent_names', JSON.stringify(names));
    }

    function loadModeratorNames() {
        const raw = localStorage.getItem('sbm_mod_agent_names');
        if(raw) {
            const names = JSON.parse(raw);
            names.forEach((name, idx) => {
                const field = document.querySelector(`.mod-name-field[data-agent="${idx+1}"]`);
                if(field) field.value = name;
            });
        } else {
            // Default pre-filled names for the user
            const defaults = ["SIM LIP GEAP", "SEE QI YANG"];
            defaults.forEach((name, idx) => {
                const field = document.querySelector(`.mod-name-field[data-agent="${idx+1}"]`);
                if(field) field.value = name;
            });
            saveModeratorNames();
        }
    }

    function showToast(msg) {
        if(!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    function saveData() {
        const key = getStorageKey();
        const data = {
            schedule: {},
            prospects: {},
            hours: {
                approach: document.getElementById('hours-approach')?.value || '',
                field: document.getElementById('hours-field')?.value || '',
                office: document.getElementById('hours-office')?.value || ''
            },
            reflection: {
                strength: document.getElementById('ref-strength')?.value || '',
                improvement: document.getElementById('ref-improvement')?.value || '',
                action: document.getElementById('ref-action')?.value || '',
                remarks: document.getElementById('ref-remarks')?.value || ''
            },
            moderator: {}
        };

        document.querySelectorAll('#schedule-body .cell-input').forEach(input => {
            const t = input.getAttribute('data-time');
            const c = input.getAttribute('data-col');
            if(!data.schedule[t]) data.schedule[t] = {};
            data.schedule[t][c] = input.value;
        });

        document.querySelectorAll('.prospect-input').forEach(input => {
            const id = input.getAttribute('data-p-id');
            const col = input.getAttribute('data-p-col');
            if(!data.prospects[id]) data.prospects[id] = {};
            data.prospects[id][col] = input.value;
        });

        document.querySelectorAll('.mod-input, .mod-name-field').forEach(input => {
            const agent = input.getAttribute('data-agent');
            const col = input.getAttribute('data-mod-col');
            if(!data.moderator[agent]) data.moderator[agent] = {};
            data.moderator[agent][col] = input.value;
        });

        localStorage.setItem(key, JSON.stringify(data));
        showToast('Data Saved Successfully');
    }

    function loadData() {
        const key = getStorageKey();
        const raw = localStorage.getItem(key);
        
        document.querySelectorAll('.cell-input, .prospect-input, .metric-input, .mod-input, .mod-name-field, textarea').forEach(el => {
            el.value = '';
        });
        calculateTotalHours();

        if (raw) {
            const data = JSON.parse(raw);
            if(data.hours) {
                if(document.getElementById('hours-approach')) document.getElementById('hours-approach').value = data.hours.approach || '';
                if(document.getElementById('hours-field')) document.getElementById('hours-field').value = data.hours.field || '';
                if(document.getElementById('hours-office')) document.getElementById('hours-office').value = data.hours.office || '';
                calculateTotalHours();
            }
            if(data.reflection) {
                if(document.getElementById('ref-strength')) document.getElementById('ref-strength').value = data.reflection.strength || '';
                if(document.getElementById('ref-improvement')) document.getElementById('ref-improvement').value = data.reflection.improvement || '';
                if(document.getElementById('ref-action')) document.getElementById('ref-action').value = data.reflection.action || '';
                if(document.getElementById('ref-remarks')) document.getElementById('ref-remarks').value = data.reflection.remarks || '';
            }
            if(data.schedule) {
                document.querySelectorAll('#schedule-body .cell-input').forEach(input => {
                    const t = input.getAttribute('data-time');
                    const c = input.getAttribute('data-col');
                    if(data.schedule[t] && data.schedule[t][c] !== undefined && data.schedule[t][c] !== null) {
                        input.value = data.schedule[t][c];
                    }
                });
            }
            if(data.prospects) {
                document.querySelectorAll('.prospect-input').forEach(input => {
                    const id = input.getAttribute('data-p-id');
                    const col = input.getAttribute('data-p-col');
                    if(data.prospects[id] && data.prospects[id][col] !== undefined && data.prospects[id][col] !== null) {
                        input.value = data.prospects[id][col];
                    }
                });
            }
            if(data.moderator) {
                document.querySelectorAll('.mod-input, .mod-name-field').forEach(input => {
                    const agent = input.getAttribute('data-agent');
                    const col = input.getAttribute('data-mod-col');
                    if(data.moderator[agent] && data.moderator[agent][col] !== undefined) {
                        input.value = data.moderator[agent][col];
                    }
                });
            }
        }
        loadModeratorNames(); // Ensure global moderator names are loaded
        if (typeof calculateModeratorTotals === 'function') {
            calculateModeratorTotals();
        }
    }

    saveBtn?.addEventListener('click', saveData);
    clearBtn?.addEventListener('click', () => {
        if(confirm('Are you sure you want to clear all data for ' + dateInput.value + '?')) {
            localStorage.removeItem(getStorageKey());
            loadData();
            showToast('Day Cleared');
        }
    });

    let saveTimeout;
    document.querySelectorAll('input, select, textarea').forEach(input => {
        if (input !== dateInput) {
            input.addEventListener('input', () => { // Changed from 'change' to 'input'
                clearTimeout(saveTimeout);
                saveTimeout = setTimeout(saveData, 1000);
            });
        }
    });

    // ---- 6. Excel Export & Import ----
    const exportBtn = document.getElementById('export-btn');
    const importBtn = document.getElementById('import-btn');
    const importInput = document.getElementById('import-excel-input');

    if(exportBtn && typeof XLSX !== 'undefined') {
        exportBtn.addEventListener('click', () => {
            const schData = [];
            document.querySelectorAll('#schedule-body tr').forEach(tr => {
                const time = tr.querySelector('.col-time').innerText;
                const rowData = { Time: time };
                tr.querySelectorAll('.cell-input').forEach(input => {
                    const col = input.getAttribute('data-col');
                    if(col) rowData[col] = input.value;
                });
                schData.push(rowData);
            });

            const pData = [];
            for (let i = 1; i <= 20; i++) {
                pData.push({
                    'No.': i,
                    'Name': document.querySelector(`[data-p-id="${i}"][data-p-col="name"]`)?.value || '',
                    'Contacted': document.querySelector(`[data-p-id="${i}"][data-p-col="contact"]`)?.value || '',
                    'Appointment Made': document.querySelector(`[data-p-id="${i}"][data-p-col="appt"]`)?.value || ''
                });
            }

            const refData = [
                { Category: "Agent Name", Value: agentInput?.value || '' },
                { Category: "Hours Approach", Value: document.getElementById('hours-approach')?.value || '' },
                { Category: "Hours Field", Value: document.getElementById('hours-field')?.value || '' },
                { Category: "Hours Office", Value: document.getElementById('hours-office')?.value || '' },
                { Category: "Total Hours", Value: document.getElementById('hours-total')?.innerText || '' },
                { Category: "Strength", Value: document.getElementById('ref-strength')?.value || '' },
                { Category: "Improvement", Value: document.getElementById('ref-improvement')?.value || '' },
                { Category: "Action Plan", Value: document.getElementById('ref-action')?.value || '' },
                { Category: "Remarks", Value: document.getElementById('ref-remarks')?.value || '' }
            ];

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(schData), "Schedule");
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pData), "Prospects");
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(refData), "Reflection");

            if (window.modCols) {
                const modData = [];
                for (let i = 1; i <= 12; i++) {
                    const name = document.querySelector(`.mod-name-field[data-agent="${i}"]`)?.value || '';
                    const row = { 'Agent ID': i, 'Agent Name': name };
                    window.modCols.forEach(col => {
                        row[col] = document.querySelector(`.mod-input[data-agent="${i}"][data-mod-col="${col}"]`)?.value || '';
                    });
                    modData.push(row);
                }
                XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(modData), "Moderator");
            }

            const safeFileName = (dateInput.value || "export").replace(/\//g, '-');
            XLSX.writeFile(wb, `SalesBuilder_${safeFileName}.xlsx`);
        });
    }

    if(importBtn && importInput && typeof XLSX !== 'undefined') {
        importBtn.addEventListener('click', () => importInput.click());
        importInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if(!file) return;
            const reader = new FileReader();
            reader.onload = (evt) => {
                const data = new Uint8Array(evt.target.result);
                const wb = XLSX.read(data, {type: 'array'});
                if(wb.Sheets["Schedule"]) {
                    const schJson = XLSX.utils.sheet_to_json(wb.Sheets["Schedule"]);
                    schJson.forEach(row => {
                        const t = row.Time;
                        for(let col in row) {
                            if(col === 'Time') continue;
                            const input = document.querySelector(`#schedule-body .cell-input[data-time="${t}"][data-col="${col}"]`);
                            if(input) input.value = row[col];
                        }
                    });
                }
                if(wb.Sheets["Prospects"]) {
                    const pJson = XLSX.utils.sheet_to_json(wb.Sheets["Prospects"]);
                    pJson.forEach(row => {
                        const id = row['No.'];
                        const nInput = document.querySelector(`[data-p-id="${id}"][data-p-col="name"]`);
                        const cInput = document.querySelector(`[data-p-id="${id}"][data-p-col="contact"]`);
                        const aInput = document.querySelector(`[data-p-id="${id}"][data-p-col="appt"]`);
                        if(nInput && row['Name'] !== undefined) nInput.value = row['Name'];
                        if(cInput && row['Contacted'] !== undefined) cInput.value = row['Contacted'];
                        if(aInput && row['Appointment Made'] !== undefined) aInput.value = row['Appointment Made'];
                    });
                }
                if(wb.Sheets["Reflection"]) {
                    const refJson = XLSX.utils.sheet_to_json(wb.Sheets["Reflection"]);
                    const importedAgentName = refJson.find(r => r.Category === "Agent Name")?.Value || '';
                    
                    // If we are in moderator view, try to find a row matching this agent name
                    const isModView = document.getElementById('moderator-view').classList.contains('active-view');
                    let targetAgentIdx = -1;

                    if(isModView && importedAgentName) {
                        for(let i=1; i<=12; i++) {
                            const modName = document.querySelector(`.mod-name-field[data-agent="${i}"]`).value.trim();
                            if(modName === importedAgentName) {
                                targetAgentIdx = i;
                                break;
                            }
                        }
                    }

                    refJson.forEach(row => {
                        const cat = row.Category;
                        const val = row.Value !== undefined ? row.Value : '';
                        
                        if(isModView && targetAgentIdx !== -1) {
                            // Map individual metrics to moderator row
                            const modMap = {
                                "Hours Approach": "m_h_appr", "Hours Field": "m_h_field", "Hours Office": "m_h_office"
                            };
                            if(modMap[cat]) {
                                const input = document.querySelector(`.mod-input[data-agent="${targetAgentIdx}"][data-mod-col="${modMap[cat]}"]`);
                                if(input) input.value = val;
                            }
                        } else {
                            if (cat === "Hours Approach") document.getElementById('hours-approach').value = val;
                            if (cat === "Hours Field") document.getElementById('hours-field').value = val;
                            if (cat === "Hours Office") document.getElementById('hours-office').value = val;
                            if (cat === "Strength") document.getElementById('ref-strength').value = val;
                            if (cat === "Improvement") document.getElementById('ref-improvement').value = val;
                            if (cat === "Action Plan") document.getElementById('ref-action').value = val;
                            if (cat === "Remarks") document.getElementById('ref-remarks').value = val;
                        }
                    });
                }
                if(wb.Sheets["Moderator"] && window.modCols) {
                    const modJson = XLSX.utils.sheet_to_json(wb.Sheets["Moderator"]);
                    modJson.forEach(row => {
                        const agentAttr = row['Agent ID'] || row['Agent Name'];
                        if(!agentAttr) return;
                        if(row['Agent ID'] !== undefined) {
                            const nameField = document.querySelector(`.mod-name-field[data-agent="${row['Agent ID']}"]`);
                            if(nameField && row['Agent Name'] !== undefined) nameField.value = row['Agent Name'];
                        }
                        window.modCols.forEach(col => {
                            const input = document.querySelector(`.mod-input[data-agent="${agentAttr}"][data-mod-col="${col}"]`);
                            if(input && row[col] !== undefined) input.value = row[col];
                        });
                    });
                }
                calculateTotalHours();
                if (typeof calculateModeratorTotals === 'function') calculateModeratorTotals();
                saveData();
                showToast("Excel Data Imported Successfully!");
                importInput.value = '';
            };
            reader.readAsArrayBuffer(file);
        });
    }

    // ---- 6b. PDF Export Logic ----
    const pdfBtn = document.getElementById('pdf-btn');
    if (pdfBtn && typeof html2pdf !== 'undefined') {
        pdfBtn.addEventListener('click', () => {
            const activeView = document.querySelector('.view-section.active-view');
            if (!activeView) return;

            // Generate a safe filename
            const dateStr = dateInput.value || "report";
            const fileName = `SBM_Report_${dateStr.replace(/\//g, '-')}.pdf`;

            const opt = {
                margin:       [10, 5, 10, 5],
                filename:     fileName,
                image:        { type: 'jpeg', quality: 1.0 },
                html2canvas:  { 
                    scale: 4, 
                    useCORS: true, 
                    letterRendering: true,
                    scrollY: 0,
                    scrollX: 0,
                    dpi: 300
                },
                jsPDF:        { unit: 'mm', format: 'a3', orientation: 'landscape', precision: 32 }
            };

            // Loading state
            const originalText = pdfBtn.innerText;
            pdfBtn.innerText = currentLang === 'zh' ? '⏳ 正在生成...' : '⏳ Generating...';
            pdfBtn.disabled = true;

            // Toggle class for layout adjustments during capture
            document.body.classList.add('exporting-pdf');

            // Use A3 landscape for better fit of wide tables
            html2pdf().set(opt).from(activeView).toPdf().get('pdf').then((pdf) => {
                // Potential extra logic for multiple pages if needed
            }).save().then(() => {
                pdfBtn.innerText = originalText;
                pdfBtn.disabled = false;
                document.body.classList.remove('exporting-pdf');
            }).catch(err => {
                console.error("PDF Export Error:", err);
                pdfBtn.innerText = originalText;
                pdfBtn.disabled = false;
                document.body.classList.remove('exporting-pdf');
                alert("PDF generation failed. Please try again.");
            });
        });
    }

    // ---- 7. Weekly Summary Logic ----
    const weekPicker = document.getElementById('week-picker');
    const weekDisplay = document.getElementById('week-range-display');
    const weeklyBody = document.getElementById('weekly-body');
    const sumCols = [
        'c_contact', 'c_appt', 'p_ref', 'p_other', 
        's_night', 's_total', 'sc_new', 'sc_old', 'f_full', 'f_other', 
        'nc_open', 'ci_close', 'cs_submit', 'tpc',
        'r_leads', 'r_appr', 'r_pres', 'r_inv', 'r_contr'
    ];

    function getMonday(d) {
        d = new Date(d);
        var day = d.getDay(), diff = d.getDate() - day + (day == 0 ? -6:1);
        return new Date(d.setDate(diff));
    }

    function formatDate(dateStr) {
        const d = new Date(dateStr);
        return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear();
    }

    function loadWeeklyData(targetDate) {
        const monday = getMonday(targetDate);
        let currentDay = new Date(monday);
        let grandTotals = {};
        sumCols.forEach(col => grandTotals[col] = 0);
        let weeklyHours = { approach: 0, field: 0, office: 0 };
        const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        let html = '';
        let startStr = formatDate(monday);
        let endStr = '';

        for(let i=0; i<7; i++) {
            const dateStr = formatDate(currentDay);
            if(i === 6) endStr = dateStr;
            const agent = agentInput ? agentInput.value.trim() : 'default';
            const key = `sbm_data_${agent}_${dateStr}`;
            const raw = localStorage.getItem(key);
            let dayData = raw ? JSON.parse(raw) : null;
            let daySums = {};
            sumCols.forEach(col => daySums[col] = 0);
            if(dayData && dayData.schedule) {
                Object.values(dayData.schedule).forEach(rowMap => {
                    sumCols.forEach(col => {
                        const val = parseFloat(rowMap[col]);
                        if(!isNaN(val)) { daySums[col] += val; grandTotals[col] += val; }
                    });
                });
            }
            if(dayData && dayData.hours) {
                weeklyHours.approach += parseFloat(dayData.hours.approach) || 0;
                weeklyHours.field += parseFloat(dayData.hours.field) || 0;
                weeklyHours.office += parseFloat(dayData.hours.office) || 0;
            }
            let labelDay = daysOfWeek[i];
            if(currentLang === 'zh' && dict[labelDay]) labelDay = dict[labelDay];
            html += `<tr>
                <td style="font-weight:600; text-align:left; padding-left:16px;">${labelDay} <span style="font-size:11px; color:#666; font-weight:400; display:block;">${dateStr}</span></td>
                ${sumCols.map(col => `<td>${daySums[col] > 0 ? daySums[col] : '-'}</td>`).join('')}
            </tr>`;
            currentDay.setDate(currentDay.getDate() + 1);
        }

        let labelTotal = dict["Weekly Total"] || "Weekly Total";
        html += `<tr style="background:#FAD1EF; font-weight:700;">
            <td style="text-align:right; padding-right:16px;">${labelTotal}</td>
            ${sumCols.map(col => `<td style="color:var(--primary); font-size:14px;">${grandTotals[col] > 0 ? grandTotals[col] : 0}</td>`).join('')}
        </tr>`;

        if(weeklyBody) weeklyBody.innerHTML = html;
        if(weekDisplay) weekDisplay.textContent = `( ${startStr} - ${endStr} )`;
        if(document.getElementById('w-hours-approach')) document.getElementById('w-hours-approach').textContent = weeklyHours.approach.toFixed(1);
        if(document.getElementById('w-hours-field')) document.getElementById('w-hours-field').textContent = weeklyHours.field.toFixed(1);
        if(document.getElementById('w-hours-office')) document.getElementById('w-hours-office').textContent = weeklyHours.office.toFixed(1);
        if(document.getElementById('w-hours-total')) document.getElementById('w-hours-total').textContent = (weeklyHours.approach + weeklyHours.field + weeklyHours.office).toFixed(1);
    }

    document.querySelector('[data-target="weekly-view"]')?.addEventListener('click', () => {
        const picker = document.getElementById('week-picker');
        const d = picker?._flatpickr ? picker._flatpickr.selectedDates[0] : new Date();
        loadWeeklyData(d || new Date());
    });

    // ---- 8. Moderator Summary Logic ----
    const modBody = document.getElementById('moderator-body');
    window.modCols = [
        'm_contacts', 'm_appt', 'm_ref', 'm_other', 
        'm_night', 'm_total', 'm_new', 'm_old', 'm_full', 'm_other_ff', 
        'm_nc', 'm_ci', 'm_cs', 'm_tpc',
        'm_h_appr', 'm_h_field', 'm_h_office'
    ];

    if(modBody) {
        let html = '';
        for(let i=1; i<=12; i++) {
            html += `<tr>
                <td class="mod-agent-col">
                    <div class="mod-input-container">
                        <span class="mod-idx">${i}</span>
                        <input type="text" class="mod-text-input mod-name-field" data-agent="${i}" data-mod-col="m_name">
                    </div>
                </td>`;
            window.modCols.forEach(col => {
                let cellClass = ['m_appt', 'm_other', 'm_total', 'm_old', 'm_other_ff', 'm_nc', 'm_ci', 'm_cs', 'm_tpc', 'm_h_office'].includes(col) ? 'mod-border-r' : '';
                html += `<td class="${cellClass}">
                    <input type="number" step="any" min="0" class="cell-input mod-input" style="font-size:14px; color:black; font-weight:500;" data-agent="${i}" data-mod-col="${col}" placeholder="0">
                </td>`;
            });
            html += `<td style="font-weight:bold; color:var(--primary); background:#F9FAFB;" id="mod-total-hrs-${i}">0.00</td></tr>`;
        }
        let labelTotal = dict["Weekly Total"] || "Weekly Total";
        html += `<tr class="mod-total-row">
            <td class="mod-agent-col" style="text-align:right !important; padding-right:16px;">${labelTotal}</td>`;
        window.modCols.forEach(col => {
            let cellClass = ['m_appt', 'm_other', 'm_total', 'm_old', 'm_other_ff', 'm_nc', 'm_ci', 'm_cs', 'm_tpc', 'm_h_office'].includes(col) ? 'mod-border-r' : '';
            html += `<td class="${cellClass}" style="color:var(--primary); font-size:14px;" id="mod-grand-${col}">0</td>`;
        });
        html += `<td style="color:var(--primary); font-size:14px;" id="mod-grand-total">0.00</td></tr>`;
        modBody.innerHTML = html;
        document.querySelectorAll('.mod-input').forEach(input => {
            input.addEventListener('input', calculateModeratorTotals);
        });
    }

    function calculateModeratorTotals() {
        let grandTotals = {};
        window.modCols.forEach(col => grandTotals[col] = 0);
        let grandTotalHrs = 0;
        for(let i=1; i<=12; i++) {
            let rowHrs = 0;
            window.modCols.forEach(col => {
                const input = document.querySelector(`.mod-input[data-agent="${i}"][data-mod-col="${col}"]`);
                const val = parseFloat(input?.value) || 0;
                grandTotals[col] += val;
                if(['m_h_appr', 'm_h_field', 'm_h_office'].includes(col)) rowHrs += val;
            });
            const hrsCell = document.getElementById(`mod-total-hrs-${i}`);
            if(hrsCell) hrsCell.textContent = rowHrs > 0 ? rowHrs.toFixed(2) : '0.00';
            grandTotalHrs += rowHrs;
        }
        window.modCols.forEach(col => {
            const cell = document.getElementById(`mod-grand-${col}`);
            if(cell) {
                if(['m_h_appr', 'm_h_field', 'm_h_office', 'm_tpc'].includes(col)) cell.textContent = grandTotals[col] > 0 ? grandTotals[col].toFixed(2) : '0';
                else cell.textContent = grandTotals[col] > 0 ? grandTotals[col] : '0'; 
            }
        });
        const gtHrs = document.getElementById('mod-grand-total');
        if(gtHrs) gtHrs.textContent = grandTotalHrs > 0 ? grandTotalHrs.toFixed(2) : '0.00';
        
        saveModeratorNames(); // Save names whenever data is updated
    }

    window.calculateModeratorTotals = calculateModeratorTotals;

    // ---- 9. Final Initialization ----
    if(weekPicker) {
        flatpickr(weekPicker, {
            dateFormat: "Y-m-d", 
            defaultDate: "today",
            onChange: function(selectedDates) {
                if(selectedDates.length > 0) loadWeeklyData(selectedDates[0]);
            }
        });
    }

    // Initialize Moderator View Date Pickers
    const modStartPicker = document.getElementById('mod-start-date');
    const modEndPicker = document.getElementById('mod-end-date');
    if(modStartPicker && modEndPicker) {
        // Find current week range to pre-fill
        const today = new Date();
        const monday = getMonday(today);
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        flatpickr(modStartPicker, {
            dateFormat: "d/m/Y",
            defaultDate: monday,
            onChange: () => { if(modBody) pullAllAgentData(); }
        });
        flatpickr(modEndPicker, {
            dateFormat: "d/m/Y",
            defaultDate: sunday,
            onChange: () => { if(modBody) pullAllAgentData(); }
        });
    }

    // ---- 8b. Pull Data from Agents Logic ----
    const pullBtn = document.getElementById('mod-pull-btn');

    function pullAllAgentData() {
        const startInput = document.getElementById('mod-start-date');
        const endInput = document.getElementById('mod-end-date');
        
        if(!startInput.value || !endInput.value) return;

        const parseDate = (str) => {
            const parts = str.split('/');
            return new Date(parts[2], parts[1]-1, parts[0]);
        };

        const startDate = parseDate(startInput.value);
        const endDate = parseDate(endInput.value);

        // Mapping Moderator Col -> Individual Col
        const mapping = {
            'm_contacts': 'c_contact', 'm_appt': 'c_appt', 'm_ref': 'p_ref', 'm_other': 'p_other',
            'm_night': 's_night', 'm_total': 's_total', 'm_new': 'sc_new', 'm_old': 'sc_old',
            'm_full': 'f_full', 'm_other_ff': 'f_other', 'm_nc': 'nc_open', 'm_ci': 'ci_close',
            'm_cs': 'cs_submit', 'm_tpc': 'tpc'
        };

        for(let i=1; i<=12; i++) {
            const nameField = document.querySelector(`.mod-name-field[data-agent="${i}"]`);
            const agentName = nameField.value.trim();
            if(!agentName) {
                 // Clear row if no name
                 window.modCols.forEach(col => {
                    const input = document.querySelector(`.mod-input[data-agent="${i}"][data-mod-col="${col}"]`);
                    if(input) input.value = '';
                });
                continue;
            }

            let totals = {};
            window.modCols.forEach(c => totals[c] = 0);

            let d = new Date(startDate);
            while(d <= endDate) {
                const dateStr = formatDate(d);
                const key = `sbm_data_${agentName}_${dateStr}`;
                const raw = localStorage.getItem(key);
                if(raw) {
                    const data = JSON.parse(raw);
                    if(data.schedule) {
                        Object.values(data.schedule).forEach(row => {
                            for(let mCol in mapping) {
                                const val = parseFloat(row[mapping[mCol]]);
                                if(!isNaN(val)) totals[mCol] += val;
                            }
                        });
                    }
                    if(data.hours) {
                        totals['m_h_appr'] += parseFloat(data.hours.approach) || 0;
                        totals['m_h_field'] += parseFloat(data.hours.field) || 0;
                        totals['m_h_office'] += parseFloat(data.hours.office) || 0;
                    }
                }
                d.setDate(d.getDate() + 1);
            }

            // Update inputs
            window.modCols.forEach(col => {
                const input = document.querySelector(`.mod-input[data-agent="${i}"][data-mod-col="${col}"]`);
                if(input) {
                    input.value = totals[col] > 0 ? (['m_h_appr', 'm_h_field', 'm_h_office', 'm_tpc'].includes(col) ? totals[col].toFixed(2) : totals[col]) : '';
                }
            });
        }
        calculateModeratorTotals();
    }

    if(pullBtn) {
        pullBtn.addEventListener('click', () => {
            pullAllAgentData();
            showToast(currentLang === 'zh' ? '已成功提取业务员数据' : 'Agent data pulled successfully');
        });
    }

    // Auto-pull when name is entered or changed
    document.querySelectorAll('.mod-name-field').forEach(field => {
        field.addEventListener('change', () => {
            saveModeratorNames();
            pullAllAgentData();
        });
    });

    loadData();
    // Also refresh weekly view if it's currently selected
    const d = document.getElementById('week-picker')?._flatpickr?.selectedDates[0] || new Date();
    loadWeeklyData(d);
});
