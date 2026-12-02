const APPOINTMENTS_API = "http://localhost:5000/api/appointments";
const DOCTORS_API = "http://localhost:5000/api/doctors";

const fallbackDoctors = [
  { name: "Dr. Neha Yadav", specialization: "General Medicine", department: "General Medicine", availableDays: "Mon - Fri", consultationFee: 500 },
  { name: "Dr. Rajesh Sharma", specialization: "Cardiology", department: "Cardiology", availableDays: "Mon, Wed, Fri", consultationFee: 800 },
  { name: "Dr. Priya Patel", specialization: "Pediatrics", department: "Pediatrics", availableDays: "Tue, Thu, Sat", consultationFee: 600 }
];

let allDoctors = [];

const scheduleBody = document.getElementById("scheduleBody");
const specFilter = document.getElementById("specFilter");
const statusFilter = document.getElementById("statusFilter");
const appointmentsBody = document.getElementById("appointmentsBody");

const form = document.getElementById("appointmentForm");
const patientNameInput = document.getElementById("patientName");
const phoneInput = document.getElementById("phone");
const doctorSelect = document.getElementById("doctor");
const dateInput = document.getElementById("date");
const timeSlotSelect = document.getElementById("timeSlot");
const formMessage = document.getElementById("formMessage");

function setMessage(text, isError) {
  formMessage.textContent = text;
  formMessage.style.color = isError ? "red" : "green";
}

// 1. Load and render doctors from backend (/api/doctors)
function renderDoctors(list) {
  scheduleBody.innerHTML = "";

  if (!list || list.length === 0) {
    scheduleBody.innerHTML = '<tr><td colspan="4">No doctors found for this specialization.</td></tr>';
    return;
  }

  list.forEach(function (doc) {
    const spec = doc.specialization || doc.spec || "General Medicine";
    const days = doc.availableDays || doc.days || "Mon - Sat";
    const fee = doc.consultationFee != null ? "₹" + doc.consultationFee : (doc.fee || "₹500");

    const row = document.createElement("tr");
    row.innerHTML =
      "<td>" + doc.name + "</td>" +
      "<td>" + spec + "</td>" +
      "<td>" + days + "</td>" +
      "<td>" + fee + "</td>";
    scheduleBody.appendChild(row);
  });
}

function populateDoctorDropdown(list) {
  const previousValue = doctorSelect.value;
  doctorSelect.innerHTML = '<option value="">-- Choose Doctor --</option>';

  list.forEach(function (doc, index) {
    const spec = doc.specialization || doc.spec || "General Medicine";
    const dept = doc.department || spec;
    const option = document.createElement("option");
    option.value = String(index);
    option.dataset.doctorName = doc.name;
    option.dataset.department = dept;
    option.textContent = doc.name + " (" + spec + ")";
    doctorSelect.appendChild(option);
  });

  if (previousValue && doctorSelect.querySelector('option[value="' + previousValue + '"]')) {
    doctorSelect.value = previousValue;
  }
}

async function loadDoctors() {
  try {
    const response = await fetch(DOCTORS_API);
    if (!response.ok) {
      throw new Error("Failed to fetch doctors");
    }
    const data = await response.json();
    allDoctors = Array.isArray(data) && data.length > 0 ? data : fallbackDoctors;
  } catch (error) {
    allDoctors = fallbackDoctors;
  }

  renderDoctors(allDoctors);
  populateDoctorDropdown(allDoctors);
  loadDraft();
}

specFilter.addEventListener("change", function () {
  const chosenSpec = specFilter.value;
  if (chosenSpec === "All") {
    renderDoctors(allDoctors);
  } else {
    const filtered = allDoctors.filter(function (doc) {
      const spec = doc.specialization || doc.spec || "";
      return spec === chosenSpec;
    });
    renderDoctors(filtered);
  }
});

// 2. Save and restore form draft using localStorage
function saveDraft() {
  const draft = {
    patientName: patientNameInput.value,
    phone: phoneInput.value,
    doctor: doctorSelect.value,
    date: dateInput.value,
    timeSlot: timeSlotSelect.value
  };
  localStorage.setItem("medicareDraft", JSON.stringify(draft));
}

function loadDraft() {
  const savedData = localStorage.getItem("medicareDraft");
  if (!savedData) return;

  const draft = JSON.parse(savedData);
  patientNameInput.value = draft.patientName || "";
  phoneInput.value = draft.phone || "";
  if (draft.doctor && doctorSelect.querySelector('option[value="' + draft.doctor + '"]')) {
    doctorSelect.value = draft.doctor;
  }
  dateInput.value = draft.date || "";
  if (draft.timeSlot) {
    timeSlotSelect.value = draft.timeSlot;
  }
}

patientNameInput.addEventListener("input", saveDraft);
phoneInput.addEventListener("input", saveDraft);
doctorSelect.addEventListener("change", saveDraft);
dateInput.addEventListener("change", saveDraft);
timeSlotSelect.addEventListener("change", saveDraft);

// 3. Load appointments from backend with optional status filter
async function loadAppointments() {
  appointmentsBody.innerHTML = '<tr><td colspan="5">Loading appointments...</td></tr>';

  const selectedStatus = statusFilter ? statusFilter.value : "All";
  const url =
    selectedStatus && selectedStatus !== "All"
      ? APPOINTMENTS_API + "?status=" + encodeURIComponent(selectedStatus)
      : APPOINTMENTS_API;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Could not load appointments");
    }

    const appointments = await response.json();
    appointmentsBody.innerHTML = "";

    if (appointments.length === 0) {
      appointmentsBody.innerHTML = '<tr><td colspan="5">No appointments found.</td></tr>';
      return;
    }

    appointments.forEach(function (item) {
      const row = document.createElement("tr");

      const docLabel = item.doctorName
        ? item.doctorName + " (" + item.department + ")"
        : item.department;

      const actionsTd = document.createElement("td");
      const btnGroup = document.createElement("div");
      btnGroup.className = "action-buttons";

      if (item.status === "Pending") {
        const confirmBtn = document.createElement("button");
        confirmBtn.type = "button";
        confirmBtn.textContent = "Confirm";
        confirmBtn.addEventListener("click", function () {
          updateAppointmentStatus(item._id, "Confirmed");
        });
        btnGroup.appendChild(confirmBtn);

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.textContent = "Mark Cancelled";
        cancelBtn.className = "btn-cancel";
        cancelBtn.addEventListener("click", function () {
          updateAppointmentStatus(item._id, "Cancelled");
        });
        btnGroup.appendChild(cancelBtn);
      } else if (item.status === "Confirmed") {
        const completeBtn = document.createElement("button");
        completeBtn.type = "button";
        completeBtn.textContent = "Mark Completed";
        completeBtn.className = "btn-complete";
        completeBtn.addEventListener("click", function () {
          updateAppointmentStatus(item._id, "Completed");
        });
        btnGroup.appendChild(completeBtn);

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.textContent = "Mark Cancelled";
        cancelBtn.className = "btn-cancel";
        cancelBtn.addEventListener("click", function () {
          updateAppointmentStatus(item._id, "Cancelled");
        });
        btnGroup.appendChild(cancelBtn);
      } else if (item.status === "Cancelled") {
        const reConfirmBtn = document.createElement("button");
        reConfirmBtn.type = "button";
        reConfirmBtn.textContent = "Re-Confirm";
        reConfirmBtn.addEventListener("click", function () {
          updateAppointmentStatus(item._id, "Confirmed");
        });
        btnGroup.appendChild(reConfirmBtn);
      }

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "btn-delete";
      deleteBtn.addEventListener("click", function () {
        deleteAppointment(item._id);
      });
      btnGroup.appendChild(deleteBtn);

      actionsTd.appendChild(btnGroup);

      row.innerHTML =
        "<td>" + item.patientName + (item.phone ? "<br><small>" + item.phone + "</small>" : "") + "</td>" +
        "<td>" + docLabel + "</td>" +
        "<td>" + item.appointmentDate + " • " + item.timeSlot + "</td>" +
        "<td><strong>" + item.status + "</strong></td>";

      row.appendChild(actionsTd);
      appointmentsBody.appendChild(row);
    });
  } catch (error) {
    appointmentsBody.innerHTML = '<tr><td colspan="5">Unable to reach backend server on port 5000.</td></tr>';
  }
}

if (statusFilter) {
  statusFilter.addEventListener("change", loadAppointments);
}

// Update status via PUT /api/appointments/:id
async function updateAppointmentStatus(id, nextStatus) {
  try {
    const response = await fetch(APPOINTMENTS_API + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus })
    });

    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message || "Could not update status.", true);
      return;
    }

    setMessage("Appointment updated to " + nextStatus + ".", false);
    loadAppointments();
  } catch (error) {
    setMessage("Network error: Make sure backend is running on port 5000.", true);
  }
}

// Delete an appointment via DELETE /api/appointments/:id
async function deleteAppointment(id) {
  const confirmed = confirm("Are you sure you want to delete this appointment record?");
  if (!confirmed) return;

  try {
    const response = await fetch(APPOINTMENTS_API + "/" + id, {
      method: "DELETE"
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.message || "Could not delete appointment.", true);
      return;
    }

    setMessage(data.message || "Appointment deleted successfully.", false);
    loadAppointments();
  } catch (error) {
    setMessage("Network error: Make sure backend is running on port 5000.", true);
  }
}

// 4. Validate form on submit and save to MongoDB via POST
form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const patientName = patientNameInput.value.trim();
  const phone = phoneInput.value.trim();
  const doctorIndex = doctorSelect.value;
  const date = dateInput.value;
  const timeSlot = timeSlotSelect.value;

  if (patientName.length < 3) {
    setMessage("Please enter at least 3 characters for patient name.", true);
    return;
  }

  if (!/^\d{10}$/.test(phone)) {
    setMessage("Please enter a valid 10-digit phone number.", true);
    return;
  }

  if (doctorIndex === "" || date === "" || timeSlot === "") {
    setMessage("Please select a doctor, preferred date, and time slot.", true);
    return;
  }

  const chosenDoc = allDoctors[Number(doctorIndex)] || fallbackDoctors[0];
  const doctorName = chosenDoc.name;
  const department = chosenDoc.department || chosenDoc.specialization || "General Medicine";

  const appointmentPayload = {
    patientName: patientName,
    phone: phone,
    doctorName: doctorName,
    department: department,
    appointmentDate: date,
    timeSlot: timeSlot,
    status: "Pending"
  };

  try {
    const response = await fetch(APPOINTMENTS_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(appointmentPayload)
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.message || "Failed to save appointment.", true);
      return;
    }

    setMessage(
      "Appointment requested (Pending) for " + data.patientName + " with " + data.doctorName + " on " + data.appointmentDate + " at " + data.timeSlot + ".",
      false
    );

    localStorage.removeItem("medicareDraft");
    form.reset();
    loadAppointments();
  } catch (error) {
    setMessage("Network error: Make sure backend is running on port 5000.", true);
  }
});

// 5. Fetch daily health tip from a free public API
async function loadHealthTip() {
  const heroSection = document.getElementById("hero");
  const tipPara = document.createElement("p");
  tipPara.className = "health-tip";
  tipPara.textContent = "Loading daily health tip...";
  heroSection.appendChild(tipPara);

  try {
    const response = await fetch("https://api.adviceslip.com/advice");
    const data = await response.json();
    tipPara.textContent = 'Daily Health Tip: "' + data.slip.advice + '"';
  } catch (error) {
    tipPara.textContent = "Daily Health Tip: Stay hydrated and get regular checkups.";
  }
}

loadDoctors();
loadAppointments();
loadHealthTip();