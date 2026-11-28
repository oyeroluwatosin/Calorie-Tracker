/**
 * NutriTrack - Vanilla Calorie & Macro Tracker
 * Pure HTML, CSS, and JavaScript. No external libraries, no backend.
 */

(function () {
  'use strict';

  // --- Constants & Storage Keys ---
  const STORAGE_KEY = 'nutritrack_app_data_v1';
  const SVG_CIRCUMFERENCE = 464.956; // 2 * PI * 74

  const PRESET_FOODS = [
    { name: 'Oatmeal & Berries', meal: 'Breakfast', calories: 320, protein: 11, carbs: 54, fat: 5, serving: '1 bowl' },
    { name: 'Scrambled Eggs (2)', meal: 'Breakfast', calories: 180, protein: 14, carbs: 1, fat: 12, serving: '2 eggs' },
    { name: 'Grilled Chicken (150g)', meal: 'Lunch', calories: 245, protein: 46, carbs: 0, fat: 5, serving: '150g' },
    { name: 'Brown Rice (1 cup)', meal: 'Lunch', calories: 215, protein: 5, carbs: 45, fat: 2, serving: '1 cup (195g)' },
    { name: 'Salmon Fillet (180g)', meal: 'Dinner', calories: 370, protein: 38, carbs: 0, fat: 23, serving: '1 fillet' },
    { name: 'Avocado (Half)', meal: 'Lunch', calories: 160, protein: 2, carbs: 9, fat: 15, serving: '1/2 medium' },
    { name: 'Whey Protein Shake', meal: 'Snacks', calories: 150, protein: 26, carbs: 4, fat: 2, serving: '1 scoop + water' },
    { name: 'Greek Yogurt (200g)', meal: 'Snacks', calories: 140, protein: 20, carbs: 8, fat: 1, serving: '200g cup' },
    { name: 'Banana', meal: 'Snacks', calories: 105, protein: 1.3, carbs: 27, fat: 0.3, serving: '1 medium' },
    { name: 'Almonds Handful', meal: 'Snacks', calories: 165, protein: 6, carbs: 6, fat: 14, serving: '28g (23 nuts)' }
  ];

  // --- State Initialization ---
  let appState = {
    settings: {
      calorieGoal: 2000,
      proteinGoal: 120,
      carbsGoal: 200,
      fatGoal: 65,
      waterGoal: 8
    },
    days: {}
  };

  let currentDate = getTodayDateString();

  // --- Helper Functions ---
  function getTodayDateString() {
    const today = new Date();
    return formatDateISO(today);
  }

  function formatDateISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function parseISODate(isoStr) {
    const [y, m, d] = isoStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDisplayDate(isoStr) {
    const todayStr = getTodayDateString();
    const targetDate = parseISODate(isoStr);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = formatDateISO(yesterday);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = formatDateISO(tomorrow);

    const options = { month: 'short', day: 'numeric' };
    const dateFormatted = targetDate.toLocaleDateString('en-US', options);

    if (isoStr === todayStr) {
      return `Today, ${dateFormatted}`;
    } else if (isoStr === yesterdayStr) {
      return `Yesterday, ${dateFormatted}`;
    } else if (isoStr === tomorrowStr) {
      return `Tomorrow, ${dateFormatted}`;
    } else {
      const weekday = targetDate.toLocaleDateString('en-US', { weekday: 'short' });
      return `${weekday}, ${dateFormatted}`;
    }
  }

  function formatTimeNow() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // --- Storage Management ---
  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        appState = JSON.parse(saved);
        if (!appState.settings) {
          appState.settings = {
            calorieGoal: 2000,
            proteinGoal: 120,
            carbsGoal: 200,
            fatGoal: 65,
            waterGoal: 8
          };
        }
        if (!appState.days) {
          appState.days = {};
        }
      } else {
        // Seed default starter entries for today so user gets a warm experience right away
        seedInitialData();
        saveData();
      }
    } catch (e) {
      console.error('Failed to load from localStorage:', e);
      seedInitialData();
    }
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
      showToast('Error saving data. Storage might be full.');
    }
  }

  function seedInitialData() {
    const today = getTodayDateString();
    appState.days[today] = {
      water: 4,
      entries: [
        {
          id: 'seed-1',
          name: 'Greek Yogurt with Blueberries',
          meal: 'Breakfast',
          calories: 220,
          protein: 18,
          carbs: 26,
          fat: 2,
          serving: '1 bowl',
          time: '08:30'
        },
        {
          id: 'seed-2',
          name: 'Grilled Chicken & Quinoa Bowl',
          meal: 'Lunch',
          calories: 520,
          protein: 48,
          carbs: 45,
          fat: 12,
          serving: '1 plate',
          time: '12:45'
        },
        {
          id: 'seed-3',
          name: 'Handful of Raw Almonds',
          meal: 'Snacks',
          calories: 165,
          protein: 6,
          carbs: 6,
          fat: 14,
          serving: '28g',
          time: '16:15'
        }
      ]
    };
  }

  function getDayData(isoStr) {
    if (!appState.days[isoStr]) {
      appState.days[isoStr] = {
        water: 0,
        entries: []
      };
    }
    return appState.days[isoStr];
  }

  // --- UI Elements ---
  const datePickerInput = document.getElementById('date-picker');
  const currentDateLabel = document.getElementById('current-date-label');
  const dateDisplayBtn = document.getElementById('date-display-btn');
  const prevDayBtn = document.getElementById('prev-day-btn');
  const nextDayBtn = document.getElementById('next-day-btn');
  const todayBtn = document.getElementById('today-btn');

  const openSettingsBtn = document.getElementById('open-settings-btn');
  const openAddFoodBtn = document.getElementById('open-add-food-btn');

  // Summary Elements
  const caloriesRemainingVal = document.getElementById('calories-remaining-val');
  const caloriesRemainingLabel = document.getElementById('calories-remaining-label');
  const calorieProgressBar = document.getElementById('calorie-progress-bar');
  const calorieStatusPill = document.getElementById('calorie-status-pill');

  const summaryGoalCalories = document.getElementById('summary-goal-calories');
  const summaryEatenCalories = document.getElementById('summary-eaten-calories');
  const summaryLeftCalories = document.getElementById('summary-left-calories');

  // Macros Elements
  const valProtein = document.getElementById('val-protein');
  const goalProtein = document.getElementById('goal-protein');
  const fillProtein = document.getElementById('fill-protein');
  const pctProtein = document.getElementById('pct-protein');

  const valCarbs = document.getElementById('val-carbs');
  const goalCarbs = document.getElementById('goal-carbs');
  const fillCarbs = document.getElementById('fill-carbs');
  const pctCarbs = document.getElementById('pct-carbs');

  const valFat = document.getElementById('val-fat');
  const goalFat = document.getElementById('goal-fat');
  const fillFat = document.getElementById('fill-fat');
  const pctFat = document.getElementById('pct-fat');

  // Water Elements
  const waterCountElem = document.getElementById('water-count');
  const waterGoalCountElem = document.getElementById('water-goal-count');
  const waterMinusBtn = document.getElementById('water-minus-btn');
  const waterPlusBtn = document.getElementById('water-plus-btn');
  const waterCupsContainer = document.getElementById('water-cups-container');

  // Presets & Chart Elements
  const quickPresetChips = document.getElementById('quick-preset-chips');
  const barChartContainer = document.getElementById('bar-chart');
  const chartTargetDisplay = document.getElementById('chart-target-display');

  // Meal Lists
  const totalItemsBadge = document.getElementById('total-items-badge');
  const meals = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

  // Modals
  const foodModal = document.getElementById('food-modal');
  const closeFoodModalBtn = document.getElementById('close-food-modal-btn');
  const cancelFoodBtn = document.getElementById('cancel-food-btn');
  const foodForm = document.getElementById('food-form');
  const foodModalTitle = document.getElementById('food-modal-title');
  const entryIdInput = document.getElementById('entry-id');
  const foodNameInput = document.getElementById('food-name');
  const foodMealInput = document.getElementById('food-meal');
  const foodCaloriesInput = document.getElementById('food-calories');
  const foodProteinInput = document.getElementById('food-protein');
  const foodCarbsInput = document.getElementById('food-carbs');
  const foodFatInput = document.getElementById('food-fat');
  const foodServingInput = document.getElementById('food-serving');
  const foodTimeInput = document.getElementById('food-time');

  const settingsModal = document.getElementById('settings-modal');
  const closeSettingsModalBtn = document.getElementById('close-settings-modal-btn');
  const cancelSettingsBtn = document.getElementById('cancel-settings-btn');
  const settingsForm = document.getElementById('settings-form');
  const setCalorieGoal = document.getElementById('set-calorie-goal');
  const setProteinGoal = document.getElementById('set-protein-goal');
  const setCarbsGoal = document.getElementById('set-carbs-goal');
  const setFatGoal = document.getElementById('set-fat-goal');
  const setWaterGoal = document.getElementById('set-water-goal');
  const exportDataBtn = document.getElementById('export-data-btn');
  const importFileInput = document.getElementById('import-file-input');
  const clearDataBtn = document.getElementById('clear-data-btn');

  const toastContainer = document.getElementById('toast-container');

  // --- Toast Function ---
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 3000);
  }

  // --- Render All App Components ---
  function renderApp() {
    renderDateNav();
    renderSummaryAndMacros();
    renderWaterTracker();
    renderQuickPresets();
    renderHistoryChart();
    renderMealLists();
  }

  // 1. Render Date Navigation
  function renderDateNav() {
    datePickerInput.value = currentDate;
    currentDateLabel.textContent = formatDisplayDate(currentDate);
  }

  // 2. Render Hero Dashboard & Macros
  function renderSummaryAndMacros() {
    const dayData = getDayData(currentDate);
    const settings = appState.settings;

    let eatenCals = 0;
    let eatenProtein = 0;
    let eatenCarbs = 0;
    let eatenFat = 0;

    dayData.entries.forEach(item => {
      eatenCals += Number(item.calories) || 0;
      eatenProtein += Number(item.protein) || 0;
      eatenCarbs += Number(item.carbs) || 0;
      eatenFat += Number(item.fat) || 0;
    });

    // Round values
    eatenCals = Math.round(eatenCals);
    eatenProtein = Math.round(eatenProtein * 10) / 10;
    eatenCarbs = Math.round(eatenCarbs * 10) / 10;
    eatenFat = Math.round(eatenFat * 10) / 10;

    const goalCals = Number(settings.calorieGoal) || 2000;
    const diffCals = goalCals - eatenCals;

    summaryGoalCalories.textContent = goalCals.toLocaleString();
    summaryEatenCalories.textContent = eatenCals.toLocaleString();

    // Calorie Dial & Progress
    if (diffCals >= 0) {
      caloriesRemainingVal.textContent = diffCals.toLocaleString();
      caloriesRemainingLabel.textContent = 'kcal left';
      summaryLeftCalories.textContent = diffCals.toLocaleString();
      summaryLeftCalories.className = 'stat-box-value highlight-rem';

      calorieStatusPill.textContent = 'On Track';
      calorieStatusPill.className = 'calorie-budget-badge';

      const progressRatio = Math.min(1, eatenCals / goalCals);
      const dashOffset = SVG_CIRCUMFERENCE * (1 - progressRatio);
      calorieProgressBar.style.strokeDashoffset = dashOffset;
      calorieProgressBar.style.stroke = '#10b981';
    } else {
      const overCals = Math.abs(diffCals);
      caloriesRemainingVal.textContent = '+' + overCals.toLocaleString();
      caloriesRemainingLabel.textContent = 'kcal over';
      summaryLeftCalories.textContent = '-' + overCals.toLocaleString();
      summaryLeftCalories.className = 'stat-box-value highlight-over';

      calorieStatusPill.textContent = 'Over Budget';
      calorieStatusPill.className = 'calorie-budget-badge over-budget';

      calorieProgressBar.style.strokeDashoffset = 0;
      calorieProgressBar.style.stroke = '#ef4444';
    }

    // Macros
    const goalP = Number(settings.proteinGoal) || 120;
    const goalC = Number(settings.carbsGoal) || 200;
    const goalF = Number(settings.fatGoal) || 65;

    valProtein.textContent = eatenProtein;
    goalProtein.textContent = goalP;
    const pctP = Math.round((eatenProtein / goalP) * 100);
    fillProtein.style.width = Math.min(100, pctP) + '%';
    pctProtein.textContent = `${pctP}% of goal`;

    valCarbs.textContent = eatenCarbs;
    goalCarbs.textContent = goalC;
    const pctC = Math.round((eatenCarbs / goalC) * 100);
    fillCarbs.style.width = Math.min(100, pctC) + '%';
    pctCarbs.textContent = `${pctC}% of goal`;

    valFat.textContent = eatenFat;
    goalFat.textContent = goalF;
    const pctF = Math.round((eatenFat / goalF) * 100);
    fillFat.style.width = Math.min(100, pctF) + '%';
    pctFat.textContent = `${pctF}% of goal`;
  }

  // 3. Render Water Tracker
  function renderWaterTracker() {
    const dayData = getDayData(currentDate);
    const count = dayData.water || 0;
    const goal = Number(appState.settings.waterGoal) || 8;

    waterCountElem.textContent = count;
    waterGoalCountElem.textContent = goal;

    waterCupsContainer.innerHTML = '';
    for (let i = 1; i <= Math.max(goal, count); i++) {
      const pill = document.createElement('button');
      pill.className = 'water-cup-pill' + (i <= count ? ' filled' : '');
      pill.title = `Glass ${i} (250ml)`;
      pill.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="${i <= count ? '#ffffff' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>`;
      pill.addEventListener('click', () => {
        if (dayData.water === i) {
          dayData.water = i - 1;
        } else {
          dayData.water = i;
        }
        saveData();
        renderWaterTracker();
      });
      waterCupsContainer.appendChild(pill);
    }
  }

  // 4. Render Quick Preset Chips
  function renderQuickPresets() {
    quickPresetChips.innerHTML = '';
    PRESET_FOODS.forEach(food => {
      const chip = document.createElement('button');
      chip.className = 'preset-chip-btn';
      chip.innerHTML = `
        <span>${food.name}</span>
        <span class="preset-chip-cal">+${food.calories}</span>
      `;
      chip.addEventListener('click', () => {
        quickAddFood(food);
      });
      quickPresetChips.appendChild(chip);
    });
  }

  function quickAddFood(food) {
    const dayData = getDayData(currentDate);
    const newEntry = {
      id: 'entry-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: food.name,
      meal: food.meal || 'Snacks',
      calories: Number(food.calories) || 0,
      protein: Number(food.protein) || 0,
      carbs: Number(food.carbs) || 0,
      fat: Number(food.fat) || 0,
      serving: food.serving || '',
      time: formatTimeNow()
    };
    dayData.entries.push(newEntry);
    saveData();
    renderApp();
    showToast(`Added ${food.name} to ${food.meal}!`);
  }

  // 5. Render 7-Day History Chart
  function renderHistoryChart() {
    barChartContainer.innerHTML = '';
    const goal = Number(appState.settings.calorieGoal) || 2000;
    chartTargetDisplay.textContent = goal.toLocaleString();

    // Compute the 7-day span ending at currentDate
    const selectedDateObj = parseISODate(currentDate);
    const dayList = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(selectedDateObj);
      d.setDate(d.getDate() - i);
      const iso = formatDateISO(d);
      const dayData = appState.days[iso] || { entries: [] };
      const totalCals = dayData.entries.reduce((sum, item) => sum + (Number(item.calories) || 0), 0);
      dayList.push({
        iso: iso,
        dateObj: d,
        calories: Math.round(totalCals),
        weekday: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        formatted: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      });
    }

    // Find max value to calibrate height scale
    const maxVal = Math.max(goal * 1.15, ...dayList.map(d => d.calories));

    // Target reference line
    const targetPercentage = (goal / maxVal) * 100;
    const targetLine = document.createElement('div');
    targetLine.className = 'chart-target-line';
    targetLine.style.bottom = `${targetPercentage}%`;
    barChartContainer.appendChild(targetLine);

    dayList.forEach(item => {
      const col = document.createElement('div');
      col.className = 'chart-bar-column' + (item.iso === currentDate ? ' active-chart-day' : '');

      const isOver = item.calories > goal;
      const heightPercent = Math.max(4, Math.min(100, (item.calories / maxVal) * 100));

      col.innerHTML = `
        <div class="chart-bar-tooltip">${item.formatted}: ${item.calories.toLocaleString()} kcal</div>
        <div class="chart-bar-wrapper">
          <div class="chart-bar-fill ${item.iso === currentDate ? 'is-today' : ''} ${isOver ? 'is-over' : ''}" style="height: ${heightPercent}%"></div>
        </div>
        <div class="chart-bar-label">${item.weekday}</div>
      `;

      col.addEventListener('click', () => {
        currentDate = item.iso;
        renderApp();
      });

      barChartContainer.appendChild(col);
    });
  }

  // 6. Render Meal Lists & Entries
  function renderMealLists() {
    const dayData = getDayData(currentDate);
    const entries = dayData.entries || [];
    totalItemsBadge.textContent = `${entries.length} item${entries.length === 1 ? '' : 's'} logged`;

    meals.forEach(mealName => {
      const mealLower = mealName.toLowerCase();
      const listContainer = document.getElementById(`items-${mealLower}`);
      const summaryElem = document.getElementById(`summary-${mealLower}`);

      const mealEntries = entries.filter(e => e.meal === mealName);

      let mealCals = 0;
      let mealProt = 0;
      let mealCarbs = 0;
      let mealFat = 0;

      listContainer.innerHTML = '';

      if (mealEntries.length === 0) {
        listContainer.innerHTML = `<div class="empty-meal-placeholder">No items logged for ${mealLower}</div>`;
      } else {
        mealEntries.forEach(entry => {
          mealCals += Number(entry.calories) || 0;
          mealProt += Number(entry.protein) || 0;
          mealCarbs += Number(entry.carbs) || 0;
          mealFat += Number(entry.fat) || 0;

          const row = document.createElement('div');
          row.className = 'food-item-row';
          row.innerHTML = `
            <div class="food-item-left">
              <span class="food-item-name">${escapeHTML(entry.name)}</span>
              <div class="food-item-details">
                ${entry.serving ? `<span class="food-item-badge-pill">${escapeHTML(entry.serving)}</span>` : ''}
                ${entry.time ? `<span>${escapeHTML(entry.time)}</span>` : ''}
                <span>&bull;</span>
                <span>${entry.protein || 0}g P</span>
                <span>&bull;</span>
                <span>${entry.carbs || 0}g C</span>
                <span>&bull;</span>
                <span>${entry.fat || 0}g F</span>
              </div>
            </div>
            <div class="food-item-right">
              <div class="food-item-cal">${Math.round(entry.calories)} <span>kcal</span></div>
              <div class="food-item-actions">
                <button class="item-action-icon-btn edit-icon-btn" title="Edit entry">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="item-action-icon-btn delete-icon-btn" title="Delete entry">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </div>
          `;

          // Edit Handler
          row.querySelector('.edit-icon-btn').addEventListener('click', () => {
            openEditFoodModal(entry);
          });

          // Delete Handler
          row.querySelector('.delete-icon-btn').addEventListener('click', () => {
            deleteFoodEntry(entry.id);
          });

          listContainer.appendChild(row);
        });
      }

      summaryElem.innerHTML = `<strong>${Math.round(mealCals)}</strong> kcal &bull; ${Math.round(mealProt)}g P &bull; ${Math.round(mealCarbs)}g C &bull; ${Math.round(mealFat)}g F`;
    });
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag));
  }

  // --- Food Modal Operations ---
  function openAddFoodModal(presetMeal) {
    foodForm.reset();
    entryIdInput.value = '';
    foodModalTitle.textContent = 'Log Food Entry';
    foodMealInput.value = presetMeal || 'Breakfast';
    foodTimeInput.value = formatTimeNow();
    foodModal.classList.add('active');
    setTimeout(() => foodNameInput.focus(), 50);
  }

  function openEditFoodModal(entry) {
    entryIdInput.value = entry.id;
    foodModalTitle.textContent = 'Edit Food Entry';
    foodNameInput.value = entry.name;
    foodMealInput.value = entry.meal;
    foodCaloriesInput.value = entry.calories;
    foodProteinInput.value = entry.protein || '';
    foodCarbsInput.value = entry.carbs || '';
    foodFatInput.value = entry.fat || '';
    foodServingInput.value = entry.serving || '';
    foodTimeInput.value = entry.time || '';
    foodModal.classList.add('active');
  }

  function closeFoodModal() {
    foodModal.classList.remove('active');
  }

  function deleteFoodEntry(id) {
    const dayData = getDayData(currentDate);
    const idx = dayData.entries.findIndex(e => e.id === id);
    if (idx !== -1) {
      const removed = dayData.entries.splice(idx, 1)[0];
      saveData();
      renderApp();
      showToast(`Removed "${removed.name}"`);
    }
  }

  window.openAddModalWithMeal = function (meal) {
    openAddFoodModal(meal);
  };

  foodForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const dayData = getDayData(currentDate);
    const existingId = entryIdInput.value;

    const entryData = {
      id: existingId || ('entry-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4)),
      name: foodNameInput.value.trim(),
      meal: foodMealInput.value,
      calories: Math.max(0, parseFloat(foodCaloriesInput.value) || 0),
      protein: Math.max(0, parseFloat(foodProteinInput.value) || 0),
      carbs: Math.max(0, parseFloat(foodCarbsInput.value) || 0),
      fat: Math.max(0, parseFloat(foodFatInput.value) || 0),
      serving: foodServingInput.value.trim(),
      time: foodTimeInput.value || formatTimeNow()
    };

    if (existingId) {
      const index = dayData.entries.findIndex(i => i.id === existingId);
      if (index !== -1) {
        dayData.entries[index] = entryData;
        showToast(`Updated "${entryData.name}"`);
      }
    } else {
      dayData.entries.push(entryData);
      showToast(`Added "${entryData.name}"`);
    }

    saveData();
    renderApp();
    closeFoodModal();
  });

  // --- Water Tracker Event Listeners ---
  waterPlusBtn.addEventListener('click', () => {
    const dayData = getDayData(currentDate);
    dayData.water = (dayData.water || 0) + 1;
    saveData();
    renderWaterTracker();
  });

  waterMinusBtn.addEventListener('click', () => {
    const dayData = getDayData(currentDate);
    if ((dayData.water || 0) > 0) {
      dayData.water = dayData.water - 1;
      saveData();
      renderWaterTracker();
    }
  });

  // --- Settings Modal Operations ---
  function openSettingsModal() {
    const settings = appState.settings;
    setCalorieGoal.value = settings.calorieGoal || 2000;
    setProteinGoal.value = settings.proteinGoal || 120;
    setCarbsGoal.value = settings.carbsGoal || 200;
    setFatGoal.value = settings.fatGoal || 65;
    setWaterGoal.value = settings.waterGoal || 8;
    settingsModal.classList.add('active');
  }

  function closeSettingsModal() {
    settingsModal.classList.remove('active');
  }

  settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    appState.settings.calorieGoal = Math.max(100, parseInt(setCalorieGoal.value, 10) || 2000);
    appState.settings.proteinGoal = Math.max(0, parseInt(setProteinGoal.value, 10) || 120);
    appState.settings.carbsGoal = Math.max(0, parseInt(setCarbsGoal.value, 10) || 200);
    appState.settings.fatGoal = Math.max(0, parseInt(setFatGoal.value, 10) || 65);
    appState.settings.waterGoal = Math.max(1, parseInt(setWaterGoal.value, 10) || 8);

    saveData();
    renderApp();
    closeSettingsModal();
    showToast('Nutrition goals updated successfully!');
  });

  // Export JSON
  exportDataBtn.addEventListener('click', () => {
    const jsonStr = JSON.stringify(appState, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nutritrack_backup_${getTodayDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Data exported successfully!');
  });

  // Import JSON
  importFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      try {
        const imported = JSON.parse(event.target.result);
        if (imported && imported.settings && imported.days) {
          appState = imported;
          saveData();
          renderApp();
          closeSettingsModal();
          showToast('Data successfully restored!');
        } else {
          alert('Invalid NutriTrack backup file structure.');
        }
      } catch (err) {
        alert('Could not parse JSON file. Please ensure it is a valid backup file.');
      }
      importFileInput.value = '';
    };
    reader.readAsText(file);
  });

  // Clear All Data
  clearDataBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all logged food entries and history? This cannot be undone.')) {
      appState.days = {};
      saveData();
      renderApp();
      closeSettingsModal();
      showToast('All calorie data has been cleared.');
    }
  });

  // --- Date Navigation Listeners ---
  dateDisplayBtn.addEventListener('click', () => {
    datePickerInput.showPicker ? datePickerInput.showPicker() : datePickerInput.focus();
  });

  datePickerInput.addEventListener('change', (e) => {
    if (e.target.value) {
      currentDate = e.target.value;
      renderApp();
    }
  });

  prevDayBtn.addEventListener('click', () => {
    const d = parseISODate(currentDate);
    d.setDate(d.getDate() - 1);
    currentDate = formatDateISO(d);
    renderApp();
  });

  nextDayBtn.addEventListener('click', () => {
    const d = parseISODate(currentDate);
    d.setDate(d.getDate() + 1);
    currentDate = formatDateISO(d);
    renderApp();
  });

  todayBtn.addEventListener('click', () => {
    currentDate = getTodayDateString();
    renderApp();
  });

  // Modal open / close listeners
  openAddFoodBtn.addEventListener('click', () => openAddFoodModal());
  closeFoodModalBtn.addEventListener('click', closeFoodModal);
  cancelFoodBtn.addEventListener('click', closeFoodModal);

  openSettingsBtn.addEventListener('click', openSettingsModal);
  closeSettingsModalBtn.addEventListener('click', closeSettingsModal);
  cancelSettingsBtn.addEventListener('click', closeSettingsModal);

  // Close modals when clicking backdrop
  [foodModal, settingsModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });

  // ESC key closes active modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      foodModal.classList.remove('active');
      settingsModal.classList.remove('active');
    }
  });

  // --- Application Bootstrap ---
  loadData();
  renderApp();

})();
