// ========================================
// FAMILY HQ - FAMILY PLANNER
// ========================================


// ========================================
// 1. FIND HTML ELEMENTS
// ========================================

// Event form elements
const eventForm = document.getElementById("eventForm");
const eventName = document.getElementById("eventName");
const eventDate = document.getElementById("eventDate");
// Event time inputs
const eventStartTime = document.getElementById("eventStartTime");
const eventEndTime = document.getElementById("eventEndTime");
const eventList = document.getElementById("eventList");
// Convert 24-hour time to 12-hour time
function formatTime(time) {

    // Handle events without times
    if (!time) {
        return "";
    }

    const [hours, minutes] = time.split(":").map(Number);

    const period = hours >= 12 ? "PM" : "AM";

    const formattedHours = hours % 12 || 12;

    return formattedHours + ":" +
        String(minutes).padStart(2, "0") +
        " " + period;

}
// Event editing elements
const saveEventButton = document.getElementById("saveEventButton");
const cancelEditButton = document.getElementById("cancelEditButton");

// Track which event is being edited
let editingEventId = null;

// Find the event category dropdown
const eventCategory = document.getElementById("eventCategory");
// Calendar elements
const monthYear = document.getElementById("monthYear");
const calendarDays = document.getElementById("calendarDays");

const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");


// ========================================
// 2. CALENDAR VARIABLES
// ========================================

// Get today's date
const today = new Date();

// Get the current month and year
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

// Store the selected date
let selectedDate = "";


// ========================================
// 3. LOAD SAVED EVENTS
// ========================================

let events = [];

try {

    const savedEvents = JSON.parse(
        localStorage.getItem("familyEvents")
    );

    events = Array.isArray(savedEvents) ? savedEvents : [];

} catch (error) {

    console.error("Could not load saved events:", error);

}


// ========================================
// 4. SAVE EVENTS
// ========================================

function saveEvents() {

    localStorage.setItem(
        "familyEvents",
        JSON.stringify(events)
    );

}


// ========================================
// 5. FORMAT DATES
// ========================================

function formatDate(year, month, day) {

    return (
        year + "-" +
        String(month + 1).padStart(2, "0") + "-" +
        String(day).padStart(2, "0")
    );

}


// ========================================
// 6. DISPLAY SAVED EVENTS
// ========================================

function displayEvents() {

    // Clear existing event list
    eventList.innerHTML = "";

    // Sort events by date
    events.sort(function(a, b) {

        return a.date.localeCompare(b.date);

    });

    // Create an item for each event
    events.forEach(function(event) {

        const listItem = document.createElement("li");

        // Event information
        const eventText = document.createElement("span");

       // Display event name and date
let displayText = event.date + " - " + event.name;

// Add time information if available
if (event.startTime && event.endTime) {

    displayText += " (" +
        formatTime(event.startTime) +
        " - " +
        formatTime(event.endTime) +
        ")";

}

eventText.textContent = displayText;

        // Delete button
        // Create Edit button
const editButton = document.createElement("button");

editButton.textContent = "Edit";

editButton.classList.add("edit-event");

// Start editing when clicked
editButton.addEventListener("click", function() {

    startEditingEvent(event.id);

});
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.classList.add("delete-event");

        // Delete selected event
        deleteButton.addEventListener("click", function() {

            events = events.filter(function(savedEvent) {

                return savedEvent.id !== event.id;

            });

            saveEvents();

            displayEvents();

        });

        // Add elements to list
        listItem.appendChild(eventText);

const buttonGroup = document.createElement("div");
buttonGroup.classList.add("event-actions");

buttonGroup.appendChild(editButton);
buttonGroup.appendChild(deleteButton);

listItem.appendChild(buttonGroup);
eventList.appendChild(listItem);
    });

    // Refresh calendar whenever events change
    renderCalendar();

}


// ========================================
// 7. CREATE MONTHLY CALENDAR
// ========================================

function renderCalendar() {

    // Clear previous calendar
    calendarDays.innerHTML = "";

    // Get first day of displayed month
    const firstDay = new Date(
        currentYear,
        currentMonth,
        1
    );

    // Number of days in displayed month
    const daysInMonth = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    // Weekday on which the month begins
    const startingDay = firstDay.getDay();

    // Display month and year
    monthYear.textContent = firstDay.toLocaleDateString(
        "en-CA",
        {
            month: "long",
            year: "numeric"
        }
    );

    // Create blank cells before first day
    for (let i = 0; i < startingDay; i++) {

        const emptyCell = document.createElement("div");

        emptyCell.classList.add("calendar-empty");

        calendarDays.appendChild(emptyCell);

    }

    // Create calendar days
    for (let day = 1; day <= daysInMonth; day++) {

        const dayButton = document.createElement("button");

        dayButton.type = "button";

        dayButton.classList.add("calendar-day");

        // Format this day's date
        const dateString = formatDate(
            currentYear,
            currentMonth,
            day
        );

        // Add day number
        const dayNumber = document.createElement("strong");

        dayNumber.textContent = day;

        dayButton.appendChild(dayNumber);

        // Highlight today
        const todayString = formatDate(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        if (dateString === todayString) {

            dayButton.classList.add("today");

        }

        // Highlight selected date
        if (dateString === selectedDate) {

            dayButton.classList.add("selected");

        }

        // Find events for this day
        const dayEvents = events.filter(function(event) {

            return event.date === dateString;

        });

        // Display events inside calendar
dayEvents.forEach(function(event) {

    // Create event label
    const eventLabel = document.createElement("span");

    // Add standard event styling
    eventLabel.classList.add("calendar-event");

    // List of supported categories
    const validCategories = [
        "baby",
        "birthday",
        "family",
        "household",
        "appointment",
        "other"
    ];
// Event editing elements
const saveEventButton = document.getElementById("saveEventButton");
const cancelEditButton = document.getElementById("cancelEditButton");

// Track which event is being edited
let editingEventId = null;

    // Use Other for older events without a category
    const category = validCategories.includes(event.category)
        ? event.category
        : "other";

    // Apply category colour
    eventLabel.classList.add("category-" + category);

    // Display event name
   // Show start time before event name
if (event.startTime) {

    eventLabel.textContent =
        formatTime(event.startTime) + " " + event.name;

} else {

    eventLabel.textContent = event.name;

}

    // Add event to calendar day
    dayButton.appendChild(eventLabel);

});

        // Select a calendar date
        dayButton.addEventListener("click", function() {

            selectedDate = dateString;

            // Update date input
            eventDate.value = dateString;

            // Refresh selected date styling
            renderCalendar();

        });

        // Add day to calendar
        calendarDays.appendChild(dayButton);

    }

}


// ========================================
// ADD OR UPDATE EVENTS
// ========================================

// Reset the form after adding or editing
function resetEventForm() {

    editingEventId = null;

    eventForm.reset();

    saveEventButton.textContent = "Add Event";

    cancelEditButton.hidden = true;

}


// Add or update an event
eventForm.addEventListener("submit", function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Get form values
    const name = eventName.value.trim();
    const date = eventDate.value;
    const category = eventCategory.value;
// Get selected times
const startTime = eventStartTime.value;
const endTime = eventEndTime.value;
    // Validate inputs
    if (!name || !date || !category) {
        return;
    }

    if (editingEventId !== null) {

        // Find the event being edited
        const existingEvent = events.find(function(savedEvent) {
            return savedEvent.id === editingEventId;
        });

        if (!existingEvent) {
            resetEventForm();
            return;
        }
// Both times must be provided together
if ((startTime && !endTime) || (!startTime && endTime)) {

    alert("Please enter both a start and end time, or leave both blank.");

    return;

}

// End time must be later than start time
if (startTime && endTime && endTime <= startTime) {

    alert("The end time must be later than the start time.");

    return;

}

        // Update the existing event
        existingEvent.name = name;
        existingEvent.date = date;
        existingEvent.category = category;
        existingEvent.startTime = startTime;
        existingEvent.endTime = endTime;


    } else {

        // Create a new event
        const newEvent = {
            id: Date.now() + Math.random(),
            name: name,
            date: date,
            category: category,
            startTime: startTime,
            endTime: endTime
        };
        
        // Add the new event to our array
        events.push(newEvent);

    }

    // Save changes
    saveEvents();

    // Update event list and calendar
    displayEvents();

    // Reset the form
    resetEventForm();

});


// Cancel editing
cancelEditButton.addEventListener("click", function() {

    resetEventForm();

});

// ========================================
// 9. CALENDAR NAVIGATION
// ========================================

// Previous month
prevMonth.addEventListener("click", function() {

    currentMonth--;

    // Handle previous year
    if (currentMonth < 0) {

        currentMonth = 11;

        currentYear--;

    }

    renderCalendar();

});


// Next month
nextMonth.addEventListener("click", function() {

    currentMonth++;

    // Handle next year
    if (currentMonth > 11) {

        currentMonth = 0;

        currentYear++;

    }

    renderCalendar();

});


// ========================================
// 10. INITIALIZE FAMILY PLANNER
// ========================================

// Display saved events and monthly calendar
displayEvents();
// ========================================
// EDIT EXISTING EVENTS
// ========================================

function startEditingEvent(id) {

    // Find the selected event
    const selectedEvent = events.find(function(event) {
        return event.id === id;
    });

    if (!selectedEvent) {
        return;
    }

    // Remember which event we're editing
    editingEventId = selectedEvent.id;

    // Fill the form with the event's information
    eventName.value = selectedEvent.name;
    eventDate.value = selectedEvent.date;
    eventCategory.value = selectedEvent.category || "other";
// Load saved event times
eventStartTime.value = selectedEvent.startTime || "";
eventEndTime.value = selectedEvent.endTime || "";
    // Change the button text
    saveEventButton.textContent = "Save Changes";

    // Show Cancel Editing button
    cancelEditButton.hidden = false;

    // Scroll to the form
    eventForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}