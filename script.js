if (!sessionStorage.getItem("demoSessionStarted")) {
  sessionStorage.setItem("demoSessionStarted", "1");
  localStorage.removeItem("currentUser");
}

let isSignUp = false;

function generateMemberId() {
    const requests = JSON.parse(localStorage.getItem("membershipRequests") || "[]");
    let newId = "";
    let exists = true;

    while (exists) {
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        newId = `LIB-${randomNum}`;
        exists = requests.some(req => req.id === newId);
    }
    return newId;
}

function showError(message) {
    const errorMsg = document.getElementById("errorMsg");
    errorMsg.innerText = message;
    errorMsg.style.display = "block";
}

function clearError() {
    const errorMsg = document.getElementById("errorMsg");
    errorMsg.innerText = "";
    errorMsg.style.display = "none";
}

function toggleMode(event) {
    event.preventDefault();
    isSignUp = !isSignUp;
    clearError();

    const formTitle = document.getElementById("formTitle");
    const signupFields = document.getElementById("signupFields");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");
    const generatedIdInput = document.getElementById("generatedId");
    const memberIdBox = document.getElementById("memberIdBox");
    const loginMemberIdInput = document.getElementById("loginMemberId");
    const normalLoginBox = document.getElementById("normalLoginBox");
    const demoLoginSection = document.getElementById("demoLoginSection");
    const signupButtonBox = document.getElementById("signupButtonBox");
    const toggleText = document.getElementById("toggleText");
    const toggleLink = document.getElementById("toggleLink");
    const resultBox = document.getElementById("resultBox");

    resultBox.style.display = "none";

    if (isSignUp) {
        formTitle.innerText = "Create Account";
        signupFields.style.display = "block";
        emailInput.required = true;
        phoneInput.required = true;

        memberIdBox.style.display = "none";
        loginMemberIdInput.required = false;

        normalLoginBox.style.display = "none";
        demoLoginSection.style.display = "none";
        signupButtonBox.style.display = "block";

        generatedIdInput.value = generateMemberId();

        toggleText.innerText = "Already have a Membership?";
        toggleLink.innerText = "Login";
    } else {
        formTitle.innerText = "Library Login";
        signupFields.style.display = "none";
        emailInput.required = false;
        phoneInput.required = false;

        memberIdBox.style.display = "block";
        loginMemberIdInput.required = true;

        normalLoginBox.style.display = "block";
        demoLoginSection.style.display = "block";
        signupButtonBox.style.display = "none";

        toggleText.innerText = "Don't have a Membership?";
        toggleLink.innerText = "Sign Up";
    }
}

function quickDemoLogin(role) {
    clearError();

    const demoSession = role === "admin"
        ? {
            role: "admin",
            isDemo: true,
            username: "Demo Admin",
            id: "ADMIN-DEMO",
            permissions: ["manage_books", "approve_members", "view_reports"]
        }
        : {
            role: "member",
            isDemo: true,
            username: "Demo Member",
            id: "LIB-DEMO-01",
            permissions: ["browse_books", "borrow_books", "view_my_loans"]
        };

    localStorage.setItem("currentUser", JSON.stringify(demoSession));
    window.location.href = "home.html";
}

const authForm = document.getElementById("authForm");
if (authForm){
     authForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();

    const username = document.getElementById("username").value.trim();

    if (isSignUp) {
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const memberId = document.getElementById("generatedId").value;

        if (!username || !email || !phone) {
            showError("pleas enter complete data.");
            return;
        }

        const newRequest = {
            id: memberId,
            username: username,
            email: email,
            phone: phone,
            status: "pending", // pending | approved | rejected
            createdAt: new Date().toLocaleString()
        };

        const requests = JSON.parse(localStorage.getItem("membershipRequests") || "[]");
        requests.push(newRequest);
        localStorage.setItem("membershipRequests", JSON.stringify(requests));

        const resultBox = document.getElementById("resultBox");
        resultBox.style.display = "block";
        resultBox.innerHTML = `
            <strong>Membership Request Sent!</strong><br>
            Your ID: <b>${memberId}</b><br>
            Status: <b>Pending Admin Approval</b>
        `;

        document.getElementById("email").value = "";
        document.getElementById("phone").value = "";
        document.getElementById("generatedId").value = generateMemberId();
        return;
    }

    const memberIdInput = document.getElementById("loginMemberId").value.trim();

    if (!username || !memberIdInput) {
        showError("please enter Username/ID.");
        return;
    }

    if (username.toLowerCase() === "admin" && memberIdInput.toUpperCase() === "ADMIN-01") {
        localStorage.setItem("currentUser", JSON.stringify({
            role: "admin",
            isDemo: false,
            username: "Admin",
            id: "ADMIN-01",
            permissions: ["manage_books", "approve_members", "view_reports"]
        }));
        window.location.href = "admin.html";
        return;
    }

    const requests = JSON.parse(localStorage.getItem("membershipRequests") || "[]");
    const member = requests.find(
        req => req.id.toLowerCase() === memberIdInput.toLowerCase()
    );

    if (!member) {
        showError("Membership not found creat/check a membership.");
        return;
    }

    if (member.username.toLowerCase() !== username.toLowerCase()) {
        showError("Name not correct.");
        return;
    }

    if (member.status === "pending") {
        showError(`Your (${member.id}) is pending.`);
        return;
    }

    if (member.status === "rejected") {
        showError(`Your Membership(${member.id})is rejected.`);
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify({
        role: "member",
        isDemo: false,
        ...member,
        permissions: ["browse_books", "borrow_books", "view_my_loans"]
    }));
    window.location.href = "member.html";
      });
}

/* ===== GLOBAL LOGIN BUTTON & NAVBAR HANDLER (ALL PAGES) ===== */
document.addEventListener("DOMContentLoaded", () => {
  const globalLoginBtn = document.getElementById("loginBtn");
  if (globalLoginBtn) {
    globalLoginBtn.addEventListener("click", (e) => {
      if (globalLoginBtn.tagName === "A") {
        const href = globalLoginBtn.getAttribute("href") || "login.html";
        if (!e.defaultPrevented) {
          window.location.href = href;
        }
      } else {
        e.preventDefault();
        window.location.href = "login.html";
      }
    });
  }
});

/* ===== HOME PAGE ===== */
document.addEventListener("DOMContentLoaded", () => {
  // يشتغل فقط في صفحة Home
  if (!document.querySelector(".hero")) return;

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  // 1) قراءة حالة تسجيل الدخول من localStorage
  const currentUser = safeParse("currentUser", null);

  let roleKey = "guest"; // guest | m | l
  let roleLabel = "Guest";

  if (currentUser) {
    const r = (currentUser.role || "").toLowerCase();
    if (r === "admin" || r === "librarian" || r === "l") {
      roleKey = "l";
      roleLabel = "Librarian";
    } else {
      roleKey = "m";
      roleLabel = "Member";
    }
  }

  // 2) إظهار/إخفاء روابط الـ Navbar حسب الدور
  document.querySelectorAll("[data-role]").forEach((el) => {
    const allowedRoles = (el.getAttribute("data-role") || "").toLowerCase().split(/\s+/);
    el.style.display = allowedRoles.includes(roleKey) ? "" : "none";
  });

  // 3) ضبط زر Login وقائمة تفاصيل الميمبر
  const loginBtn = document.getElementById("loginBtn");
  const heroLoginCta = document.getElementById("heroLoginCta");
  const memberMenuWrap = document.getElementById("memberMenuWrap");

  if (currentUser) {
    if (loginBtn) loginBtn.style.display = "none";
    if (heroLoginCta) heroLoginCta.style.display = "none";
    if (memberMenuWrap) memberMenuWrap.style.display = "block";

    const username = currentUser.username || roleLabel;
    const userAvatar = document.getElementById("userAvatar");
    const userNameDisplay = document.getElementById("userNameDisplay");
    const userRoleBadge = document.getElementById("userRoleBadge");
    const ddFullName = document.getElementById("ddFullName");
    const ddMemberId = document.getElementById("ddMemberId");

    if (userAvatar) userAvatar.textContent = username.charAt(0).toUpperCase();
    if (userNameDisplay) userNameDisplay.textContent = username;
    if (userRoleBadge) userRoleBadge.textContent = roleLabel;
    if (ddFullName) ddFullName.textContent = username;
    if (ddMemberId) {
      ddMemberId.textContent = `ID: ${currentUser.id || currentUser.membershipId || "LIB-2026"}`;
    }
  } else {
    if (loginBtn) loginBtn.style.display = "inline-flex";
    if (heroLoginCta) heroLoginCta.style.display = "";
    if (memberMenuWrap) memberMenuWrap.style.display = "none";
  }

  // فتح وقفل قائمة الميمبر (مع منع تكرار الحدث)
  const memberTrigger = document.getElementById("memberTrigger");
  const memberDropdown = document.getElementById("memberDropdown");
  if (memberTrigger && memberDropdown && !memberTrigger.dataset.bound) {
    memberTrigger.dataset.bound = "true";

    memberTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      const isOpen = memberDropdown.classList.toggle("show");
      memberDropdown.style.display = isOpen ? "block" : "none";
    });

    document.addEventListener("click", (e) => {
      if (!memberMenuWrap?.contains(e.target)) {
        memberDropdown.classList.remove("show");
        memberDropdown.style.display = "none";
      }
    });

    memberDropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  // تسجيل الخروج
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn && !logoutBtn.dataset.bound) {
    logoutBtn.dataset.bound = "true";
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }

  // 4) بيانات تجريبية في localStorage (لو مش موجودة)
  if (!localStorage.getItem("booksData")) {
    localStorage.setItem(
      "booksData",
      JSON.stringify([
        { id: 1, title: "Clean Code", author: "Robert C. Martin", genre: "Software", copies: 4 },
        { id: 2, title: "Atomic Habits", author: "James Clear", genre: "Self-Growth", copies: 1 },
        { id: 3, title: "The Pragmatic Programmer", author: "Andrew Hunt", genre: "Programming", copies: 0 },
        { id: 4, title: "Design Patterns", author: "Erich Gamma", genre: "Architecture", copies: 2 }
      ])
    );
  }

  const books = safeParse("booksData", []);

  // بيانات الميمبر وقروضه وإشعاراته الشخصية
  const memberSummary = safeParse("memberSummary", {
    activeLoans: 2,
    nextDue: "Dec 12",
    fines: 0,
    personalNotifs: [
      "✅ Your borrow request for 'Clean Code' was approved.",
      "⏳ Reminder: 'Atomic Habits' is due on Dec 12.",
      "📌 Pre-booking queue updated for 'The Pragmatic Programmer'."
    ]
  });

  if (currentUser) {
    const ddLoansCount = document.getElementById("ddLoansCount");
    const ddDueDate = document.getElementById("ddDueDate");
    const ddFines = document.getElementById("ddFines");
    const ddNotifsEl = document.getElementById("ddPersonalNotifs");

    if (ddLoansCount) ddLoansCount.textContent = memberSummary.activeLoans;
    if (ddDueDate) ddDueDate.textContent = memberSummary.nextDue;
    if (ddFines) ddFines.textContent = `$${memberSummary.fines}`;
    if (ddNotifsEl) {
      ddNotifsEl.innerHTML = (memberSummary.personalNotifs || [])
        .map((msg) => `<li>${msg}</li>`)
        .join("");
    }
  }

  // 5) عرض الكتب المميزة + البحث من الهيرو (يشتغل لو الصفحة فيها booksGrid)
  const booksGrid = document.getElementById("booksGrid");
  const heroSearchInput = document.getElementById("heroSearchInput");
  const heroSearchBtn = document.getElementById("heroSearchBtn");

  function renderBooks(query = "") {
    if (!booksGrid) return;
    const q = query.trim().toLowerCase();
    const list = books.filter(
      (b) =>
        (b.title || "").toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q) ||
        (b.genre || "").toLowerCase().includes(q)
    );

    if (!list.length) {
      booksGrid.innerHTML = `<p>No books found matching "${query}".</p>`;
      return;
    }

    booksGrid.innerHTML = list
      .map((b) => {
        const copies = Number(b.copies) || 0;
        let badgeClass = "ok";
        let badgeText = `${copies} Available`;
        if (copies === 0) {
          badgeClass = "no";
          badgeText = "Unavailable (0)";
        } else if (copies === 1) {
          badgeClass = "low";
          badgeText = "1 Copy Left";
        }

        return `
          <div class="book-card">
            <div class="book-top">
              <div class="book-title">${b.title}</div>
              <span class="badge ${badgeClass}">${badgeText}</span>
            </div>
            <div class="book-meta">
              <div>✍️ Author: ${b.author}</div>
              <div>🏷️ Genre: ${b.genre}</div>
            </div>
            <div class="book-actions">
              <a href="book-details.html?id=${b.id}" class="btn btn-primary">Book Details</a>
            </div>
          </div>
        `;
      })
      .join("");
  }

  if (booksGrid) {
    renderBooks();
  }

  if (heroSearchBtn && heroSearchInput && booksGrid) {
    heroSearchBtn.addEventListener("click", () => {
      renderBooks(heroSearchInput.value);
      booksGrid.scrollIntoView({ behavior: "smooth" });
    });
    heroSearchInput.addEventListener("input", () => renderBooks(heroSearchInput.value));
  }

  // 6) الدايرة العائمة للرسائل العامة (تشتغل لو العناصر موجودة في الصفحة)
  const generalMessages = [
    "📢 Library hours: Open daily from 9:00 AM to 8:00 PM.",
    "🆕 New computer science & literature arrivals added this week!",
    "⚠️ Late returns incur a $1/day overdue fine. Renew early from your dashboard."
  ];

  const generalNotifBtn = document.getElementById("generalNotifBtn");
  const generalNotifPopover = document.getElementById("generalNotifPopover");
  const closePopoverBtn = document.getElementById("closePopoverBtn");
  const generalNotifList = document.getElementById("generalNotifList");
  const generalNotifCount = document.getElementById("generalNotifCount");

  if (generalNotifCount) generalNotifCount.textContent = generalMessages.length;
  if (generalNotifList) {
    generalNotifList.innerHTML = generalMessages.map((m) => `<li>${m}</li>`).join("");
  }

  if (generalNotifBtn && generalNotifPopover && !generalNotifBtn.dataset.bound) {
    generalNotifBtn.dataset.bound = "true";
    generalNotifBtn.addEventListener("click", (e) => {
      e.stopImmediatePropagation();
      const isOpen = generalNotifPopover.classList.toggle("show");
      generalNotifPopover.style.display = isOpen ? "block" : "none";
    });
    generalNotifPopover.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", (e) => {
      if (!generalNotifPopover.contains(e.target) && e.target !== generalNotifBtn) {
        generalNotifPopover.classList.remove("show");
        generalNotifPopover.style.display = "none";
      }
    });
  }

  if (closePopoverBtn && generalNotifPopover && !closePopoverBtn.dataset.bound) {
    closePopoverBtn.dataset.bound = "true";
    closePopoverBtn.addEventListener("click", () => {
      generalNotifPopover.classList.remove("show");
      generalNotifPopover.style.display = "none";
    });
  }
});

/* ===== BOOK CATALOG ===== */


/* ===== BOOK CATALOG ===== */
document.addEventListener("DOMContentLoaded", () => {
  const catalogGridEl = document.getElementById("catalogBooksGrid");
  const categoriesGridEl = document.getElementById("categoriesGrid");
  const genreFilterEl = document.getElementById("genreFilter");

  // يشتغل فقط في صفحة الكتالوج
  if (!catalogGridEl && !categoriesGridEl && !genreFilterEl) return;

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 1) قراءة المستخدم وضبط الـ Navbar والـ Role
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  let roleKey = "guest";
  let roleLabel = "Guest";

  if (currentUser) {
    const r = (currentUser.role || "").toLowerCase();
    if (r === "admin" || r === "librarian" || r === "l") {
      roleKey = "l";
      roleLabel = "Librarian";
    } else {
      roleKey = "m";
      roleLabel = "Member";
    }
  }

  document.querySelectorAll("[data-role]").forEach((el) => {
    const allowedRoles = el.getAttribute("data-role").toLowerCase().split(/\s+/);
    el.style.display = allowedRoles.includes(roleKey) ? "" : "none";
  });

  const loginBtn = document.getElementById("loginBtn");
  const memberMenuWrap = document.getElementById("memberMenuWrap");
  const librarianManageBtn = document.getElementById("librarianManageBtn");

  if (roleKey === "l" && librarianManageBtn) {
    librarianManageBtn.style.display = "inline-flex";
  }

  if (currentUser) {
    if (loginBtn) loginBtn.style.display = "none";
    if (memberMenuWrap) memberMenuWrap.style.display = "block";

    const username = currentUser.username || roleLabel;
    const avatarEl = document.getElementById("userAvatar");
    const nameEl = document.getElementById("userNameDisplay");
    const badgeEl = document.getElementById("userRoleBadge");
    const ddNameEl = document.getElementById("ddFullName");
    const ddIdEl = document.getElementById("ddMemberId");

    if (avatarEl) avatarEl.textContent = username.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = username;
    if (badgeEl) badgeEl.textContent = roleLabel;
    if (ddNameEl) ddNameEl.textContent = username;
    if (ddIdEl) {
      ddIdEl.textContent = `ID: ${currentUser.id || currentUser.membershipId || "LIB-2026"}`;
    }

    const memberSummary = JSON.parse(localStorage.getItem("memberSummary") || "null") || {
      activeLoans: 2,
      nextDue: "Dec 12",
      fines: 0,
      personalNotifs: [
        "✅ Your borrow request for 'Clean Code' was approved.",
        "⏳ Reminder: 'Atomic Habits' is due on Dec 12."
      ]
    };

    const ddLoansEl = document.getElementById("ddLoansCount");
    const ddDueEl = document.getElementById("ddDueDate");
    const ddFinesEl = document.getElementById("ddFines");
    const ddNotifsEl = document.getElementById("ddPersonalNotifs");

    if (ddLoansEl) ddLoansEl.textContent = memberSummary.activeLoans;
    if (ddDueEl) ddDueEl.textContent = memberSummary.nextDue;
    if (ddFinesEl) ddFinesEl.textContent = `$${memberSummary.fines}`;
    if (ddNotifsEl) {
      ddNotifsEl.innerHTML = (memberSummary.personalNotifs || [])
        .map((msg) => `<li>${msg}</li>`)
        .join("");
    }
  } else {
    if (loginBtn) loginBtn.style.display = "inline-flex";
    if (memberMenuWrap) memberMenuWrap.style.display = "none";
  }

  const memberTrigger = document.getElementById("memberTrigger");
  const memberDropdown = document.getElementById("memberDropdown");
  if (memberTrigger && memberDropdown) {
    memberTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      memberDropdown.classList.toggle("show");
    });
    document.addEventListener("click", () => memberDropdown.classList.remove("show"));
    memberDropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }

  // 2) الكتب الافتراضية (8 كتب موزعة على 4 فئات: 3، 2، 2، 1)
  const defaultBooks = [
    // Software (3 books)
    {
      id: 1,
      title: "Clean Code",
      author: "Robert C. Martin",
      genre: "Software",
      copies: 4,
      description: "A handbook of agile software craftsmanship and writing maintainable code."
    },
    {
      id: 2,
      title: "Refactoring",
      author: "Martin Fowler",
      genre: "Software",
      copies: 2,
      description: "Improving the design of existing code without altering external behavior."
    },
    {
      id: 3,
      title: "Working Effectively with Legacy Code",
      author: "Michael Feathers",
      genre: "Software",
      copies: 0,
      description: "Strategies and patterns for safely modifying and testing older codebases."
    },

    // Self-Growth (2 books)
    {
      id: 4,
      title: "Atomic Habits",
      author: "James Clear",
      genre: "Self-Growth",
      copies: 1,
      description: "An easy and proven way to build good habits and break bad ones."
    },
    {
      id: 5,
      title: "Deep Work",
      author: "Cal Newport",
      genre: "Self-Growth",
      copies: 3,
      description: "Rules for focused success in a distracted world."
    },

    // Programming (2 books)
    {
      id: 6,
      title: "The Pragmatic Programmer",
      author: "Andrew Hunt",
      genre: "Programming",
      copies: 0,
      description: "Practical advice and core principles for modern software developers."
    },
    {
      id: 7,
      title: "Eloquent JavaScript",
      author: "Marijn Haverbeke",
      genre: "Programming",
      copies: 5,
      description: "A modern introduction to programming, web development, and JavaScript."
    },

    // Architecture (1 book)
    {
      id: 8,
      title: "Design Patterns",
      author: "Erich Gamma",
      genre: "Architecture",
      copies: 2,
      description: "Elements of reusable object-oriented software design."
    }
  ];

  // قراءة الكتب من localStorage أولاً للحفاظ على الكتب المضافة أو المعدلة
  let books = [];
  try {
    const parsed = JSON.parse(localStorage.getItem("booksData") || "null");
    books = Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultBooks;
  } catch {
    books = defaultBooks;
  }
  localStorage.setItem("booksData", JSON.stringify(books));

  // 3) تعريف 4 فئات أساسية وملء فلتر الـ Genre بيهم
  const mainCategories = [
    { name: "Software", icon: "💻", desc: "Clean code & engineering craft" },
    { name: "Self-Growth", icon: "🌱", desc: "Habits, mindset & productivity" },
    { name: "Programming", icon: "⌨️", desc: "Practical coding & algorithms" },
    { name: "Architecture", icon: "🏛️", desc: "Patterns & scalable systems" }
  ];

  const allGenres = [
    ...mainCategories.map((c) => c.name),
    ...books.map((b) => b.genre).filter(Boolean)
  ];
  const uniqueGenres = [...new Set(allGenres)];

  if (genreFilterEl) {
    genreFilterEl.innerHTML = `<option value="all">All Genres</option>`;
    uniqueGenres.forEach((genre) => {
      const opt = document.createElement("option");
      opt.value = genre;
      opt.textContent = genre;
      genreFilterEl.appendChild(opt);
    });
  }

  // 4) عناصر البحث والفلترة والترتيب والعرض
  const searchInput = document.getElementById("catalogSearchInput");
  const availabilityFilter = document.getElementById("availabilityFilter");
  const sortSelect = document.getElementById("sortSelect");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const countEl = document.getElementById("resultsCount");

  function renderCategoryCards() {
    if (!categoriesGridEl) return;
    const activeGenre = genreFilterEl ? genreFilterEl.value : "all";

    categoriesGridEl.innerHTML = mainCategories
      .map((cat) => {
        const catBooks = books.filter(
          (b) => (b.genre || "").toLowerCase() === cat.name.toLowerCase()
        );
        const totalCopies = catBooks.reduce((sum, b) => sum + (Number(b.copies) || 0), 0);
        const isActive = activeGenre.toLowerCase() === cat.name.toLowerCase();

        return `
          <button
            type="button"
            class="category-card ${isActive ? "active" : ""}"
            data-genre="${cat.name}"
          >
            <div class="category-top">
              <span class="category-name">${cat.name}</span>
              <span class="category-icon">${cat.icon}</span>
            </div>
            <div class="category-meta">${cat.desc}</div>
            <div class="category-meta">
              <strong>${catBooks.length}</strong> ${catBooks.length === 1 ? "book" : "books"} ·
              <strong>${totalCopies}</strong> ${totalCopies === 1 ? "copy" : "copies"}
            </div>
          </button>
        `;
      })
      .join("");

    categoriesGridEl.querySelectorAll(".category-card").forEach((card) => {
      card.addEventListener("click", () => {
        const clickedGenre = card.getAttribute("data-genre");
        if (!genreFilterEl) return;

        genreFilterEl.value =
          genreFilterEl.value.toLowerCase() === clickedGenre.toLowerCase()
            ? "all"
            : clickedGenre;

        renderCategoryCards();
        renderCatalog();
      });
    });
  }

  function getAvailabilityInfo(copies) {
    const count = Number(copies) || 0;
    if (count === 0) {
      return { badgeClass: "no", label: "Unavailable (0)" };
    }
    if (count === 1) {
      return { badgeClass: "low", label: "1 Copy Left" };
    }
    return { badgeClass: "ok", label: `${count} Available` };
  }

  function renderCatalog() {
    if (!catalogGridEl) return;

    const q = (searchInput?.value || "").trim().toLowerCase();
    const selectedGenre = genreFilterEl?.value || "all";
    const selectedAvail = availabilityFilter?.value || "all";
    const sortBy = sortSelect?.value || "default";

    const filtered = books.filter((b) => {
      const copies = Number(b.copies) || 0;
      const matchesQuery =
        !q ||
        (b.title || "").toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q) ||
        (b.genre || "").toLowerCase().includes(q);

      const matchesGenre =
        selectedGenre === "all" ||
        (b.genre || "").toLowerCase() === selectedGenre.toLowerCase();

      const matchesAvail =
        selectedAvail === "all" ||
        (selectedAvail === "available" && copies > 0) ||
        (selectedAvail === "unavailable" && copies === 0);

      return matchesQuery && matchesGenre && matchesAvail;
    });

    if (sortBy === "title-asc") {
      filtered.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    } else if (sortBy === "title-desc") {
      filtered.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
    } else if (sortBy === "copies-desc") {
      filtered.sort((a, b) => (Number(b.copies) || 0) - (Number(a.copies) || 0));
    }

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${books.length} books`;
    }

    if (!filtered.length) {
      catalogGridEl.innerHTML = `
        <div class="empty-state">
          <h3>No matching books found</h3>
          <p>Try adjusting your search keyword or resetting the filters.</p>
        </div>
      `;
      return;
    }

    catalogGridEl.innerHTML = filtered
      .map((b) => {
        const copies = Number(b.copies) || 0;
        const avail = getAvailabilityInfo(copies);

        return `
          <article class="book-card">
            <div class="book-top">
              <div class="book-title">${b.title}</div>
              <span class="badge ${avail.badgeClass}">${avail.label}</span>
            </div>
            <div class="book-meta">
              <div>✍️ Author: ${b.author}</div>
              <div>🏷️ Genre: ${b.genre}</div>
              <div>📦 Availability: <strong>${copies > 0 ? `${copies} ${copies === 1 ? "copy" : "copies"}` : "Out of stock"}</strong></div>
            </div>
            ${b.description ? `<p class="book-desc-preview">${b.description}</p>` : ""}
            <div class="book-actions">
              <a href="book-details.html?id=${b.id}" class="btn btn-primary">Book Details</a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  searchInput?.addEventListener("input", renderCatalog);
  genreFilterEl?.addEventListener("change", () => {
    renderCategoryCards();
    renderCatalog();
  });
  availabilityFilter?.addEventListener("change", renderCatalog);
  sortSelect?.addEventListener("change", renderCatalog);

  resetFiltersBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    if (genreFilterEl) genreFilterEl.value = "all";
    if (availabilityFilter) availabilityFilter.value = "all";
    if (sortSelect) sortSelect.value = "default";
    renderCategoryCards();
    renderCatalog();
  });

  renderCategoryCards();
  renderCatalog();
});



/* ===== BOOK details ===== */

/* ===== BOOK DETAILS ===== */
document.addEventListener("DOMContentLoaded", () => {
  const detailsCardEl = document.getElementById("bookDetailsCard");
  const feedbackEl = document.getElementById("detailsFeedback");

  // يشتغل فقط في صفحة تفاصيل الكتاب
  if (!detailsCardEl) return;

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  // 1) قراءة المستخدم وضبط الـ Navbar والـ Role
  const currentUser = safeParse("currentUser", null);

  let roleKey = "guest";
  let roleLabel = "Guest";

  if (currentUser) {
    const r = (currentUser.role || "").toLowerCase();
    if (r === "admin" || r === "librarian" || r === "l") {
      roleKey = "l";
      roleLabel = "Librarian";
    } else {
      roleKey = "m";
      roleLabel = "Member";
    }
  }

  document.querySelectorAll("[data-role]").forEach((el) => {
    const allowedRoles = (el.getAttribute("data-role") || "").toLowerCase().split(/\s+/);
    el.style.display = allowedRoles.includes(roleKey) ? "" : "none";
  });

  const loginBtn = document.getElementById("loginBtn");
  const memberMenuWrap = document.getElementById("memberMenuWrap");

  if (currentUser) {
    if (loginBtn) loginBtn.style.display = "none";
    if (memberMenuWrap) memberMenuWrap.style.display = "block";

    const username = currentUser.username || roleLabel;
    const avatarEl = document.getElementById("userAvatar");
    const nameEl = document.getElementById("userNameDisplay");
    const badgeEl = document.getElementById("userRoleBadge");
    const ddNameEl = document.getElementById("ddFullName");
    const ddIdEl = document.getElementById("ddMemberId");

    if (avatarEl) avatarEl.textContent = username.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = username;
    if (badgeEl) badgeEl.textContent = roleLabel;
    if (ddNameEl) ddNameEl.textContent = username;
    if (ddIdEl) {
      ddIdEl.textContent = `ID: ${currentUser.id || currentUser.membershipId || "LIB-2026"}`;
    }

    const memberSummary = safeParse("memberSummary", {
      activeLoans: 2,
      nextDue: "Dec 12",
      fines: 0,
      personalNotifs: [
        "✅ Your borrow request for 'Clean Code' was approved.",
        "⏳ Reminder: 'Atomic Habits' is due on Dec 12."
      ]
    });

    const ddLoansEl = document.getElementById("ddLoansCount");
    const ddDueEl = document.getElementById("ddDueDate");
    const ddFinesEl = document.getElementById("ddFines");
    const ddNotifsEl = document.getElementById("ddPersonalNotifs");

    if (ddLoansEl) ddLoansEl.textContent = memberSummary.activeLoans;
    if (ddDueEl) ddDueEl.textContent = memberSummary.nextDue;
    if (ddFinesEl) ddFinesEl.textContent = `$${memberSummary.fines}`;
    if (ddNotifsEl) {
      ddNotifsEl.innerHTML = (memberSummary.personalNotifs || [])
        .map((msg) => `<li>${msg}</li>`)
        .join("");
    }
  } else {
    if (loginBtn) loginBtn.style.display = "inline-flex";
    if (memberMenuWrap) memberMenuWrap.style.display = "none";
  }

  const memberTrigger = document.getElementById("memberTrigger");
  const memberDropdown = document.getElementById("memberDropdown");
  if (memberTrigger && memberDropdown) {
    memberTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = memberDropdown.classList.toggle("show");
      memberDropdown.style.display = isOpen ? "block" : "none";
    });
    document.addEventListener("click", () => {
      memberDropdown.classList.remove("show");
      memberDropdown.style.display = "none";
    });
    memberDropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }

  // 2) استخراج id الكتاب من الرابط وقراءة booksData
  const params = new URLSearchParams(window.location.search);
  const bookId = Number(params.get("id"));
  const books = safeParse("booksData", []);
  const book = books.find((b) => Number(b.id) === bookId);

  function showFeedback(message, type = "info") {
    if (!feedbackEl) return;
    feedbackEl.className = `details-feedback ${type}`;
    feedbackEl.textContent = message;
    feedbackEl.style.display = "block";
  }

  if (!book) {
    detailsCardEl.innerHTML = `
      <div>
        <h1 class="details-title">Book Not Found</h1>
        <p class="section-sub">The requested book could not be found in the catalog.</p>
      </div>
      <div class="details-actions">
        <a href="books.html" class="btn btn-primary">Browse Book Catalog</a>
      </div>
    `;
    return;
  }

  const copies = Number(book.copies) || 0;
  let badgeClass = "ok";
  let badgeText = `${copies} Available`;
  if (copies === 0) {
    badgeClass = "no";
    badgeText = "Unavailable (0)";
  } else if (copies === 1) {
    badgeClass = "low";
    badgeText = "1 Copy Left";
  }

  const currentUserId = currentUser ? (currentUser.id || currentUser.membershipId || "LIB-2026") : null;
  const existingRequests = safeParse("borrowRequests", []);
  const alreadyRequested =
    currentUser &&
    existingRequests.some(
      (r) =>
        Number(r.bookId) === Number(book.id) &&
        String(r.userId) === String(currentUserId) &&
        String(r.status || "").toLowerCase() === "pending"
    );

  const existingQueue = safeParse("preBookings", []);
  const alreadyInQueue =
    currentUser &&
    existingQueue.some(
      (q) =>
        Number(q.bookId) === Number(book.id) &&
        String(q.userId) === String(currentUserId)
    );

  const actionBtnHtml =
    copies > 0
      ? alreadyRequested
        ? `<button type="button" class="btn btn-accent" id="borrowRequestBtn" disabled>✅ Request Pending</button>`
        : `<button type="button" class="btn btn-accent" id="borrowRequestBtn">📥 Request to Borrow</button>`
      : alreadyInQueue
      ? `<button type="button" class="btn btn-primary" id="preBookBtn" disabled>📌 Already in Queue</button>`
      : `<button type="button" class="btn btn-primary" id="preBookBtn">📌 Pre-book / Join Queue</button>`;

  detailsCardEl.innerHTML = `
    <div class="details-header">
      <div>
        <span class="details-genre-pill">🏷️ ${book.genre || "General"}</span>
        <h1 class="details-title">${book.title}</h1>
      </div>
      <span class="badge ${badgeClass}">${badgeText}</span>
    </div>

    <div class="details-meta-grid">
      <div class="details-meta-item">
        <span>Author</span>
        <strong>✍️ ${book.author || "Unknown"}</strong>
      </div>
      <div class="details-meta-item">
        <span>Category</span>
        <strong>🏷️ ${book.genre || "General"}</strong>
      </div>
      <div class="details-meta-item">
        <span>Available Copies</span>
        <strong>📦 ${copies} ${copies === 1 ? "copy" : "copies"}</strong>
      </div>
    </div>

    <div class="details-desc">
      <h3>Overview</h3>
      <p>${book.description || "No description available for this book yet."}</p>
    </div>

    <div class="details-actions">
      ${actionBtnHtml}
      <a href="books.html" class="btn btn-outline">Back to Catalog</a>
    </div>
  `;

  // 3) معالجة طلب الاستعارة أو الحجز المسبق في localStorage
  const borrowBtn = document.getElementById("borrowRequestBtn");
  if (borrowBtn) {
    borrowBtn.addEventListener("click", () => {
      if (!currentUser) {
        showFeedback("Please log in as a Member or Librarian to submit a borrow request.", "warning");
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1200);
        return;
      }

      const requests = safeParse("borrowRequests", []);
      const userId = currentUser.id || currentUser.membershipId || "LIB-2026";
      const duplicate = requests.some(
        (r) =>
          Number(r.bookId) === Number(book.id) &&
          String(r.userId) === String(userId) &&
          String(r.status || "").toLowerCase() === "pending"
      );
      if (duplicate) {
        borrowBtn.disabled = true;
        borrowBtn.textContent = "✅ Request Pending";
        showFeedback(`You already have a pending borrow request for "${book.title}".`, "info");
        return;
      }

      requests.push({
        id: Date.now(),
        bookId: book.id,
        bookTitle: book.title,
        userId,
        username: currentUser.username || roleLabel,
        status: "pending",
        requestedAt: new Date().toLocaleString()
      });
      localStorage.setItem("borrowRequests", JSON.stringify(requests));

      borrowBtn.disabled = true;
      borrowBtn.textContent = "✅ Request Sent";
      showFeedback(`Borrow request submitted for "${book.title}". Waiting for librarian approval.`, "success");
    });
  }

  const preBookBtn = document.getElementById("preBookBtn");
  if (preBookBtn) {
    preBookBtn.addEventListener("click", () => {
      if (!currentUser) {
        showFeedback("Please log in first to join the pre-booking queue.", "warning");
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1200);
        return;
      }

      const queue = safeParse("preBookings", []);
      const userId = currentUser.id || currentUser.membershipId || "LIB-2026";
      const inQueue = queue.some(
        (q) => Number(q.bookId) === Number(book.id) && String(q.userId) === String(userId)
      );
      if (inQueue) {
        preBookBtn.disabled = true;
        preBookBtn.textContent = "📌 Already in Queue";
        showFeedback(`You are already in the pre-booking queue for "${book.title}".`, "info");
        return;
      }

      queue.push({
        id: Date.now(),
        bookId: book.id,
        bookTitle: book.title,
        userId,
        username: currentUser.username || roleLabel,
        createdAt: new Date().toLocaleString()
      });
      localStorage.setItem("preBookings", JSON.stringify(queue));

      preBookBtn.disabled = true;
      preBookBtn.textContent = "📌 Added to Queue";
      showFeedback(`You joined the pre-booking queue for "${book.title}".`, "info");
    });
  }
});

/* ===== BORROWING HISTORY ===== */
document.addEventListener("DOMContentLoaded", () => {
  const historyBodyEl = document.getElementById("historyTableBody");

  // يشتغل فقط في صفحة Borrowing History
  if (!historyBodyEl) return;

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  // 1) قراءة المستخدم وضبط الـ Navbar والـ Role
  const currentUser = safeParse("currentUser", null);

  let roleKey = "guest";
  let roleLabel = "Guest";

  if (currentUser) {
    const r = (currentUser.role || "").toLowerCase();
    if (r === "admin" || r === "librarian" || r === "l") {
      roleKey = "l";
      roleLabel = "Librarian";
    } else {
      roleKey = "m";
      roleLabel = "Member";
    }
  }

  document.querySelectorAll("[data-role]").forEach((el) => {
    const allowedRoles = (el.getAttribute("data-role") || "").toLowerCase().split(/\s+/);
    el.style.display = allowedRoles.includes(roleKey) ? "" : "none";
  });

  const loginBtn = document.getElementById("loginBtn");
  const memberMenuWrap = document.getElementById("memberMenuWrap");

  if (currentUser) {
    if (loginBtn) loginBtn.style.display = "none";
    if (memberMenuWrap) memberMenuWrap.style.display = "block";

    const username = currentUser.username || roleLabel;
    const avatarEl = document.getElementById("userAvatar");
    const nameEl = document.getElementById("userNameDisplay");
    const badgeEl = document.getElementById("userRoleBadge");
    const ddNameEl = document.getElementById("ddFullName");
    const ddIdEl = document.getElementById("ddMemberId");

    if (avatarEl) avatarEl.textContent = username.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = username;
    if (badgeEl) badgeEl.textContent = roleLabel;
    if (ddNameEl) ddNameEl.textContent = username;
    if (ddIdEl) {
      ddIdEl.textContent = `ID: ${currentUser.id || currentUser.membershipId || "LIB-2026"}`;
    }

    const memberSummary = safeParse("memberSummary", {
      activeLoans: 2,
      nextDue: "Dec 12",
      fines: 0,
      personalNotifs: [
        "✅ Your borrow request for 'Clean Code' was approved.",
        "⏳ Reminder: 'Atomic Habits' is due on Dec 12."
      ]
    });

    const ddLoansEl = document.getElementById("ddLoansCount");
    const ddDueEl = document.getElementById("ddDueDate");
    const ddFinesEl = document.getElementById("ddFines");
    const ddNotifsEl = document.getElementById("ddPersonalNotifs");

    if (ddLoansEl) ddLoansEl.textContent = memberSummary.activeLoans;
    if (ddDueEl) ddDueEl.textContent = memberSummary.nextDue;
    if (ddFinesEl) ddFinesEl.textContent = `$${memberSummary.fines}`;
    if (ddNotifsEl) {
      ddNotifsEl.innerHTML = (memberSummary.personalNotifs || [])
        .map((msg) => `<li>${msg}</li>`)
        .join("");
    }
  } else {
    if (loginBtn) loginBtn.style.display = "inline-flex";
    if (memberMenuWrap) memberMenuWrap.style.display = "none";
  }

  const memberTrigger = document.getElementById("memberTrigger");
  const memberDropdown = document.getElementById("memberDropdown");
  if (memberTrigger && memberDropdown) {
    memberTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = memberDropdown.classList.toggle("show");
      memberDropdown.style.display = isOpen ? "block" : "none";
    });
    document.addEventListener("click", () => {
      memberDropdown.classList.remove("show");
      memberDropdown.style.display = "none";
    });
    memberDropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }

  // 2) قراءة سجل الاستعارات من localStorage مع الحفاظ على الإضافات والتحديثات
  const defaultHistory = [
    {
      id: 101,
      bookTitle: "Refactoring",
      author: "Martin Fowler",
      borrowedDate: "2026-10-05",
      dueDate: "2026-10-19",
      returnedDate: "2026-10-18",
      fine: 0,
      status: "Returned"
    },
    {
      id: 102,
      bookTitle: "Deep Work",
      author: "Cal Newport",
      borrowedDate: "2026-10-22",
      dueDate: "2026-11-05",
      returnedDate: "2026-11-04",
      fine: 0,
      status: "Returned"
    },
    {
      id: 103,
      bookTitle: "Clean Code",
      author: "Robert C. Martin",
      borrowedDate: "2026-11-22",
      dueDate: "2026-12-12",
      returnedDate: "-",
      fine: 0,
      status: "Active"
    },
    {
      id: 104,
      bookTitle: "Design Patterns",
      author: "Erich Gamma",
      borrowedDate: "2026-11-01",
      dueDate: "2026-11-15",
      returnedDate: "2026-11-18",
      fine: 3,
      status: "Late"
    }
  ];

  if (localStorage.getItem("borrowingHistory") === null) {
    localStorage.setItem("borrowingHistory", JSON.stringify(defaultHistory));
  }

  const searchInput = document.getElementById("historySearchInput");
  const statusFilter = document.getElementById("historyStatusFilter");
  const totalCountEl = document.getElementById("histTotalCount");
  const returnedCountEl = document.getElementById("histReturnedCount");
  const openCountEl = document.getElementById("histOpenCount");

  function renderHistory() {
    const parsed = safeParse("borrowingHistory", defaultHistory);
    const historyList = Array.isArray(parsed) ? parsed : defaultHistory;

    const q = (searchInput?.value || "").trim().toLowerCase();
    const statusVal = (statusFilter?.value || "all").toLowerCase();

    const returnedTotal = historyList.filter(
      (item) => (item.status || "").toLowerCase() === "returned"
    ).length;
    const openTotal = historyList.filter(
      (item) => (item.status || "").toLowerCase() !== "returned"
    ).length;

    if (totalCountEl) totalCountEl.textContent = historyList.length;
    if (returnedCountEl) returnedCountEl.textContent = returnedTotal;
    if (openCountEl) openCountEl.textContent = openTotal;

    const filtered = historyList.filter((item) => {
      const title = item.bookTitle || item.title || "";
      const matchesQuery =
        !q ||
        title.toLowerCase().includes(q) ||
        (item.author || "").toLowerCase().includes(q);
      const matchesStatus =
        statusVal === "all" || (item.status || "").toLowerCase() === statusVal;
      return matchesQuery && matchesStatus;
    });

    if (!filtered.length) {
      historyBodyEl.innerHTML = `
        <tr>
          <td colspan="7">No borrowing records match your current filter.</td>
        </tr>
      `;
      return;
    }

    historyBodyEl.innerHTML = filtered
      .map((item) => {
        const title = item.bookTitle || item.title || "Untitled";
        const st = item.status || "Returned";
        const badgeCls =
          st.toLowerCase() === "late"
            ? "late"
            : st.toLowerCase() === "active" || st.toLowerCase() === "renewed"
            ? "active"
            : "returned";

        return `
          <tr>
            <td><strong>${title}</strong></td>
            <td>${item.author || "-"}</td>
            <td>${item.borrowedDate || "-"}</td>
            <td>${item.dueDate || "-"}</td>
            <td>${item.returnedDate || "-"}</td>
            <td>$${Number(item.fine) || 0}</td>
            <td><span class="h-badge ${badgeCls}">${st}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  searchInput?.addEventListener("input", renderHistory);
  statusFilter?.addEventListener("change", renderHistory);

  renderHistory();
});

/* ===== LIBRARIAN DASHBOARD ===== */
document.addEventListener("DOMContentLoaded", () => {
  const adminBooksBody = document.getElementById("adminBooksBody");
  const borrowRequestsBody = document.getElementById("borrowRequestsBody");
  const membershipRequestsBody = document.getElementById("membershipRequestsBody");

  // يشتغل فقط في صفحة Librarian Dashboard
  if (!adminBooksBody && !borrowRequestsBody && !membershipRequestsBody) return;

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  // 1) قراءة المستخدم وضبط الـ Navbar والـ Role
  const currentUser = safeParse("currentUser", null);

  let roleKey = "guest";
  let roleLabel = "Guest";

  if (currentUser) {
    const r = (currentUser.role || "").toLowerCase();
    if (r === "admin" || r === "librarian" || r === "l") {
      roleKey = "l";
      roleLabel = "Librarian";
    } else {
      roleKey = "m";
      roleLabel = "Member";
    }
  }

  document.querySelectorAll("[data-role]").forEach((el) => {
    const allowedRoles = (el.getAttribute("data-role") || "").toLowerCase().split(/\s+/);
    el.style.display = allowedRoles.includes(roleKey) ? "" : "none";
  });

  const loginBtn = document.getElementById("loginBtn");
  const memberMenuWrap = document.getElementById("memberMenuWrap");

  if (currentUser) {
    if (loginBtn) loginBtn.style.display = "none";
    if (memberMenuWrap) memberMenuWrap.style.display = "block";

    const username = currentUser.username || roleLabel;
    const avatarEl = document.getElementById("userAvatar");
    const nameEl = document.getElementById("userNameDisplay");
    const badgeEl = document.getElementById("userRoleBadge");
    const ddNameEl = document.getElementById("ddFullName");
    const ddIdEl = document.getElementById("ddMemberId");

    if (avatarEl) avatarEl.textContent = username.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = username;
    if (badgeEl) badgeEl.textContent = roleLabel;
    if (ddNameEl) ddNameEl.textContent = username;
    if (ddIdEl) {
      ddIdEl.textContent = `ID: ${currentUser.id || currentUser.membershipId || "LIB-2026"}`;
    }

    const memberSummary = safeParse("memberSummary", {
      activeLoans: 2,
      nextDue: "Dec 12",
      fines: 0,
      personalNotifs: [
        "✅ Your borrow request for 'Clean Code' was approved.",
        "⏳ Reminder: 'Atomic Habits' is due on Dec 12."
      ]
    });

    const ddLoansEl = document.getElementById("ddLoansCount");
    const ddDueEl = document.getElementById("ddDueDate");
    const ddFinesEl = document.getElementById("ddFines");
    const ddNotifsEl = document.getElementById("ddPersonalNotifs");

    if (ddLoansEl) ddLoansEl.textContent = memberSummary.activeLoans;
    if (ddDueEl) ddDueEl.textContent = memberSummary.nextDue;
    if (ddFinesEl) ddFinesEl.textContent = `$${memberSummary.fines}`;
    if (ddNotifsEl) {
      ddNotifsEl.innerHTML = (memberSummary.personalNotifs || [])
        .map((msg) => `<li>${msg}</li>`)
        .join("");
    }
  } else {
    if (loginBtn) loginBtn.style.display = "inline-flex";
    if (memberMenuWrap) memberMenuWrap.style.display = "none";
  }

  const memberTrigger = document.getElementById("memberTrigger");
  const memberDropdown = document.getElementById("memberDropdown");
  if (memberTrigger && memberDropdown) {
    memberTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = memberDropdown.classList.toggle("show");
      memberDropdown.style.display = isOpen ? "block" : "none";
    });
    document.addEventListener("click", () => {
      memberDropdown.classList.remove("show");
      memberDropdown.style.display = "none";
    });
    memberDropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }

  // 2) قراءة البيانات المشتركة من localStorage
  const feedbackEl = document.getElementById("adminFeedback");
  function showAdminAlert(msg, type = "success") {
    if (!feedbackEl) return;
    feedbackEl.className = `admin-alert ${type}`;
    feedbackEl.textContent = msg;
    feedbackEl.style.display = "block";
  }

  if (roleKey !== "l") {
    showAdminAlert(
      "You are viewing in preview mode. Log in with a Librarian account for full administrative privileges.",
      "warning"
    );
  }

  let books = safeParse("booksData", []);
  let borrowRequests = safeParse("borrowRequests", []);
  let preBookings = safeParse("preBookings", []);
  let activeLoans = safeParse("activeLoansData", []);
  let membershipRequests = safeParse("membershipRequests", []);
  let borrowingHistory = safeParse("borrowingHistory", []);

  if (!Array.isArray(books)) books = [];
  if (!Array.isArray(borrowRequests)) borrowRequests = [];
  if (!Array.isArray(preBookings)) preBookings = [];
  if (!Array.isArray(activeLoans)) activeLoans = [];
  if (!Array.isArray(membershipRequests)) membershipRequests = [];
  if (!Array.isArray(borrowingHistory)) borrowingHistory = [];

  function saveAll() {
    localStorage.setItem("booksData", JSON.stringify(books));
    localStorage.setItem("borrowRequests", JSON.stringify(borrowRequests));
    localStorage.setItem("preBookings", JSON.stringify(preBookings));
    localStorage.setItem("activeLoansData", JSON.stringify(activeLoans));
    localStorage.setItem("membershipRequests", JSON.stringify(membershipRequests));
    localStorage.setItem("borrowingHistory", JSON.stringify(borrowingHistory));
  }

  function notifyQueueWhenAvailable(book) {
    if (!book || (Number(book.copies) || 0) <= 0) return;
    let updated = false;
    preBookings = preBookings.map((q) => {
      const match =
        (q.bookId !== undefined && Number(q.bookId) === Number(book.id)) ||
        (q.bookTitle || "").trim().toLowerCase() === (book.title || "").trim().toLowerCase();
      if (match && !q.availableToBorrow) {
        updated = true;
        return { ...q, availableToBorrow: true, statusLabel: "Available" };
      }
      return q;
    });

    if (updated) {
      const summary = safeParse("memberSummary", {
        activeLoans: activeLoans.length,
        nextDue: activeLoans[0]?.dueDate || "Dec 12",
        fines: 0,
        personalNotifs: []
      });
      summary.personalNotifs = [
        `📌 '${book.title}' is now available for borrowing from your queue.`,
        ...(summary.personalNotifs || [])
      ];
      localStorage.setItem("memberSummary", JSON.stringify(summary));
    }
  }

  const totalBooksEl = document.getElementById("admTotalBooks");
  const totalCopiesEl = document.getElementById("admTotalCopies");
  const pendingCountEl = document.getElementById("admPendingCount");
  const queueCountEl = document.getElementById("admQueueCount");
  const preBookingBody = document.getElementById("preBookingBody");

  function renderMembershipRequests() {
    if (!membershipRequestsBody) return;

    const pendingMembers = membershipRequests.filter(
      (req) => (req.status || "pending").toLowerCase() === "pending"
    );

    if (!pendingMembers.length) {
      membershipRequestsBody.innerHTML = `<tr><td colspan="6">No pending membership requests.</td></tr>`;
      return;
    }

    membershipRequestsBody.innerHTML = pendingMembers
      .map(
        (req) => `
          <tr>
            <td><strong>${req.id}</strong></td>
            <td><strong>${req.username}</strong></td>
            <td>${req.email || "-"} · ${req.phone || "-"}</td>
            <td>${req.createdAt || "-"}</td>
            <td><span class="status-pill pending">Pending</span></td>
            <td>
              <div class="row-actions">
                <button
                  type="button"
                  class="btn btn-primary btn-sm approve-member-btn"
                  data-id="${req.id}"
                >
                  Approve
                </button>
                <button
                  type="button"
                  class="btn btn-danger btn-sm reject-member-btn"
                  data-id="${req.id}"
                >
                  Reject
                </button>
              </div>
            </td>
          </tr>
        `
      )
      .join("");

    membershipRequestsBody.querySelectorAll(".approve-member-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const reqId = btn.getAttribute("data-id");
        const target = membershipRequests.find((r) => String(r.id) === String(reqId));
        if (!target) return;

        target.status = "approved";
        saveAll();
        showAdminAlert(`Approved membership for "${target.username}" (${target.id}).`);
        renderMembershipRequests();
      });
    });

    membershipRequestsBody.querySelectorAll(".reject-member-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const reqId = btn.getAttribute("data-id");
        const target = membershipRequests.find((r) => String(r.id) === String(reqId));
        if (!target) return;

        target.status = "rejected";
        saveAll();
        showAdminAlert(`Rejected membership for "${target.username}" (${target.id}).`, "warning");
        renderMembershipRequests();
      });
    });
  }

  function renderAdminDashboard() {
    const totalCopies = books.reduce((sum, b) => sum + (Number(b.copies) || 0), 0);
    const pendingReqs = borrowRequests.filter((r) => (r.status || "pending") === "pending");

    if (totalBooksEl) totalBooksEl.textContent = books.length;
    if (totalCopiesEl) totalCopiesEl.textContent = totalCopies;
    if (pendingCountEl) pendingCountEl.textContent = pendingReqs.length;
    if (queueCountEl) queueCountEl.textContent = preBookings.length;

    renderMembershipRequests();

    // جدول طلبات الاستعارة
    if (borrowRequestsBody) {
      if (!pendingReqs.length) {
        borrowRequestsBody.innerHTML = `<tr><td colspan="5">No pending borrow requests.</td></tr>`;
      } else {
        borrowRequestsBody.innerHTML = pendingReqs
          .map(
            (req) => `
              <tr>
                <td><strong>${req.username || "Member"}</strong></td>
                <td>${req.bookTitle}</td>
                <td>${req.requestedAt || "-"}</td>
                <td><span class="status-pill pending">Pending</span></td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="btn btn-primary btn-sm approve-req-btn" data-id="${req.id}">Approve</button>
                    <button type="button" class="btn btn-danger btn-sm reject-req-btn" data-id="${req.id}">Reject</button>
                  </div>
                </td>
              </tr>
            `
          )
          .join("");

        borrowRequestsBody.querySelectorAll(".approve-req-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const reqId = Number(btn.getAttribute("data-id"));
            const targetReq = borrowRequests.find((r) => Number(r.id) === reqId);
            if (!targetReq) return;

            const targetBook = books.find(
              (b) =>
                (targetReq.bookId !== undefined && Number(b.id) === Number(targetReq.bookId)) ||
                (b.title || "").trim().toLowerCase() === (targetReq.bookTitle || "").trim().toLowerCase()
            );
            const currentCopies = Number(targetBook?.copies) || 0;

            if (!targetBook || currentCopies <= 0) {
              showAdminAlert("Cannot approve: no available copies left for this book.", "warning");
              return;
            }

            targetBook.copies = currentCopies - 1;
            borrowRequests = borrowRequests.filter((r) => Number(r.id) !== reqId);

            const today = new Date().toISOString().slice(0, 10);
            const due = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
            const recordId = Date.now();

            activeLoans.push({
              id: recordId,
              bookId: targetBook.id,
              bookTitle: targetBook.title,
              username: targetReq.username || "Member",
              borrowedDate: today,
              dueDate: due,
              status: "Active",
              renewedCount: 0
            });

            // إضافة الاستعارة الموافق عليها إلى سجل Borrowing History
            borrowingHistory.unshift({
              id: recordId,
              bookTitle: targetBook.title,
              author: targetBook.author || "-",
              memberName: targetReq.username || "Member",
              borrowedDate: today,
              dueDate: due,
              returnedDate: "-",
              fine: 0,
              status: "Active"
            });

            const summary = safeParse("memberSummary", {
              activeLoans: 0,
              nextDue: due,
              fines: 0,
              personalNotifs: []
            });
            summary.activeLoans = activeLoans.length;
            summary.nextDue = due;
            summary.personalNotifs = [
              `✅ Your borrow request for '${targetBook.title}' was approved.`,
              ...(summary.personalNotifs || [])
            ];
            localStorage.setItem("memberSummary", JSON.stringify(summary));

            saveAll();
            showAdminAlert(`Approved borrow request for "${targetBook.title}" and added to Borrowing History.`);
            renderAdminDashboard();
          });
        });

        borrowRequestsBody.querySelectorAll(".reject-req-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const reqId = Number(btn.getAttribute("data-id"));
            const targetReq = borrowRequests.find((r) => Number(r.id) === reqId);
            borrowRequests = borrowRequests.filter((r) => Number(r.id) !== reqId);
            saveAll();
            showAdminAlert(`Rejected borrow request for "${targetReq?.bookTitle || "book"}".`, "warning");
            renderAdminDashboard();
          });
        });
      }
    }

    // جدول الكتب
    if (adminBooksBody) {
      if (!books.length) {
        adminBooksBody.innerHTML = `<tr><td colspan="5">No books in catalog.</td></tr>`;
      } else {
        adminBooksBody.innerHTML = books
          .map(
            (b) => `
              <tr>
                <td><strong>${b.title}</strong></td>
                <td>${b.author}</td>
                <td>${b.genre}</td>
                <td><strong>${Number(b.copies) || 0}</strong></td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="btn btn-outline btn-sm inc-copy-btn" data-id="${b.id}">+1</button>
                    <button type="button" class="btn btn-outline btn-sm dec-copy-btn" data-id="${b.id}">-1</button>
                    <button type="button" class="btn btn-danger btn-sm del-book-btn" data-id="${b.id}">Delete</button>
                  </div>
                </td>
              </tr>
            `
          )
          .join("");

        adminBooksBody.querySelectorAll(".inc-copy-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-id"));
            const b = books.find((item) => Number(item.id) === id);
            if (!b) return;
            b.copies = (Number(b.copies) || 0) + 1;
            notifyQueueWhenAvailable(b);
            saveAll();
            renderAdminDashboard();
          });
        });

        adminBooksBody.querySelectorAll(".dec-copy-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-id"));
            const b = books.find((item) => Number(item.id) === id);
            if (!b) return;
            b.copies = Math.max(0, (Number(b.copies) || 0) - 1);
            saveAll();
            renderAdminDashboard();
          });
        });

        adminBooksBody.querySelectorAll(".del-book-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-id"));
            books = books.filter((item) => Number(item.id) !== id);
            saveAll();
            showAdminAlert("Book removed from catalog.", "warning");
            renderAdminDashboard();
          });
        });
      }
    }

    // جدول قائمة الحجز المسبق
    if (preBookingBody) {
      if (!preBookings.length) {
        preBookingBody.innerHTML = `<tr><td colspan="4">No members in pre-booking queue.</td></tr>`;
      } else {
        preBookingBody.innerHTML = preBookings
          .map(
            (q) => `
              <tr>
                <td><strong>${q.username || "Member"}</strong></td>
                <td>${q.bookTitle}</td>
                <td>${q.createdAt || "-"}</td>
                <td>
                  <button type="button" class="btn btn-outline btn-sm remove-queue-btn" data-id="${q.id}">Remove</button>
                </td>
              </tr>
            `
          )
          .join("");

        preBookingBody.querySelectorAll(".remove-queue-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-id"));
            preBookings = preBookings.filter((item) => Number(item.id) !== id);
            saveAll();
            renderAdminDashboard();
          });
        });
      }
    }
  }

  // إضافة كتاب جديد على الكتب الموجودة وحفظه في localStorage
  const addBookForm = document.getElementById("addBookForm");
  if (addBookForm) {
    addBookForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const latestBooks = safeParse("booksData", null);
      if (Array.isArray(latestBooks)) {
        books = latestBooks;
      }

      const titleInput = document.getElementById("newBookTitle");
      const authorInput = document.getElementById("newBookAuthor");
      const genreInput = document.getElementById("newBookGenre");
      const copiesInput = document.getElementById("newBookCopies");
      const descInput = document.getElementById("newBookDesc");

      const title = (titleInput?.value || "").trim();
      const author = (authorInput?.value || "").trim();
      const genre = genreInput?.value || "Software";
      const copies = Math.max(0, Number(copiesInput?.value) || 0);
      const description = (descInput?.value || "").trim();

      if (!title || !author) return;

      const maxId = books.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
      books.push({
        id: maxId + 1,
        title,
        author,
        genre,
        copies,
        description: description || "Added by librarian."
      });

      saveAll();
      addBookForm.reset();
      if (copiesInput) copiesInput.value = "2";
      showAdminAlert(`Added "${title}" (${copies} copies) on top of existing books.`);
      renderAdminDashboard();
    });
  }

  renderAdminDashboard();
});

/* ===== MEMBER DASHBOARD ===== */
document.addEventListener("DOMContentLoaded", () => {
  const activeLoansBody = document.getElementById("activeLoansBody");
  const requestsQueueBody = document.getElementById("requestsQueueBody");

  // يشتغل فقط في صفحة Member Dashboard
  if (!activeLoansBody && !requestsQueueBody) return;

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  // 1) قراءة المستخدم وضبط الـ Navbar والـ Role
  const currentUser = safeParse("currentUser", null);

  let roleKey = "guest";
  let roleLabel = "Guest";

  if (currentUser) {
    const r = (currentUser.role || "").toLowerCase();
    if (r === "admin" || r === "librarian" || r === "l") {
      roleKey = "l";
      roleLabel = "Librarian";
    } else {
      roleKey = "m";
      roleLabel = "Member";
    }
  }

  document.querySelectorAll("[data-role]").forEach((el) => {
    const allowedRoles = (el.getAttribute("data-role") || "").toLowerCase().split(/\s+/);
    el.style.display = allowedRoles.includes(roleKey) ? "" : "none";
  });

  const loginBtn = document.getElementById("loginBtn");
  const memberMenuWrap = document.getElementById("memberMenuWrap");

  const username = currentUser?.username || roleLabel;
  const userId = currentUser?.id || currentUser?.membershipId || "LIB-2026";

  if (currentUser) {
    if (loginBtn) loginBtn.style.display = "none";
    if (memberMenuWrap) memberMenuWrap.style.display = "block";

    const avatarEl = document.getElementById("userAvatar");
    const nameEl = document.getElementById("userNameDisplay");
    const badgeEl = document.getElementById("userRoleBadge");
    const ddNameEl = document.getElementById("ddFullName");
    const ddIdEl = document.getElementById("ddMemberId");

    if (avatarEl) avatarEl.textContent = username.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = username;
    if (badgeEl) badgeEl.textContent = roleLabel;
    if (ddNameEl) ddNameEl.textContent = username;
    if (ddIdEl) {
      ddIdEl.textContent = `ID: ${userId}`;
    }
  } else {
    if (loginBtn) loginBtn.style.display = "inline-flex";
    if (memberMenuWrap) memberMenuWrap.style.display = "none";
  }

  const memberTrigger = document.getElementById("memberTrigger");
  const memberDropdown = document.getElementById("memberDropdown");
  if (memberTrigger && memberDropdown) {
    memberTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = memberDropdown.classList.toggle("show");
      memberDropdown.style.display = isOpen ? "block" : "none";
    });
    document.addEventListener("click", () => {
      memberDropdown.classList.remove("show");
      memberDropdown.style.display = "none";
    });
    memberDropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }

  // 2) قراءة البيانات من localStorage مباشرة
  const welcomeTitle = document.getElementById("memberWelcomeTitle");
  const metaSub = document.getElementById("memberMetaSub");
  if (welcomeTitle) welcomeTitle.textContent = `Welcome Back, ${username}`;
  if (metaSub) {
    metaSub.textContent = `Membership ID: ${userId} · Role: ${roleLabel} · Track loans, requests, pre-bookings, and alerts.`;
  }

  const defaultLoans = [
    {
      bookTitle: "Clean Code",
      borrowedDate: "2026-11-22",
      dueDate: "2026-12-12",
      status: "Active",
      renewedCount: 0
    },
    {
      bookTitle: "Atomic Habits",
      borrowedDate: "2026-11-25",
      dueDate: "2026-12-15",
      status: "Active",
      renewedCount: 0
    }
  ];

  let books = safeParse("booksData", []);
  if (!Array.isArray(books)) books = [];

  const rawLoans = localStorage.getItem("activeLoansData");
  let activeLoans = [];
  if (rawLoans === null) {
    activeLoans = defaultLoans;
    localStorage.setItem("activeLoansData", JSON.stringify(activeLoans));
  } else {
    const parsedLoans = safeParse("activeLoansData", defaultLoans);
    activeLoans = Array.isArray(parsedLoans) ? parsedLoans : defaultLoans;
  }

  const parsedReqs = safeParse("borrowRequests", []);
  const parsedQueue = safeParse("preBookings", []);
  let borrowRequests = Array.isArray(parsedReqs)
    ? parsedReqs.filter((r) => (r.status || "pending") === "pending")
    : [];
  let preBookings = Array.isArray(parsedQueue) ? parsedQueue : [];

  const defaultSummary = {
    activeLoans: activeLoans.length,
    nextDue: activeLoans[0]?.dueDate || "Dec 12",
    fines: 0,
    personalNotifs: [
      "✅ Your borrow request for 'Clean Code' was approved.",
      "⏳ Reminder: 'Atomic Habits' is due on Dec 15."
    ]
  };

  const storedSummary = safeParse("memberSummary", null);
  let memberSummary = storedSummary
    ? {
        ...defaultSummary,
        ...storedSummary,
        activeLoans: activeLoans.length
      }
    : defaultSummary;
  localStorage.setItem("memberSummary", JSON.stringify(memberSummary));

  // تحديث إحصائيات Dropdown
  const ddLoansEl = document.getElementById("ddLoansCount");
  const ddDueEl = document.getElementById("ddDueDate");
  const ddFinesEl = document.getElementById("ddFines");
  const ddNotifsEl = document.getElementById("ddPersonalNotifs");

  function syncNavbarSummary() {
    if (ddLoansEl) ddLoansEl.textContent = memberSummary.activeLoans;
    if (ddDueEl) ddDueEl.textContent = memberSummary.nextDue;
    if (ddFinesEl) ddFinesEl.textContent = `$${memberSummary.fines}`;
    if (ddNotifsEl) {
      const list = memberSummary.personalNotifs || [];
      ddNotifsEl.innerHTML = list.length
        ? list.map((msg) => `<li>${msg}</li>`).join("")
        : `<li>No new notifications.</li>`;
    }
  }

  syncNavbarSummary();

  const kpiLoans = document.getElementById("kpiActiveLoans");
  const kpiPending = document.getElementById("kpiPendingRequests");
  const kpiQueue = document.getElementById("kpiPreBookings");
  const kpiFines = document.getElementById("kpiFines");

  function renderDashboard() {
    if (kpiLoans) kpiLoans.textContent = activeLoans.length;
    if (kpiPending) kpiPending.textContent = borrowRequests.length;
    if (kpiQueue) kpiQueue.textContent = preBookings.length;
    if (kpiFines) kpiFines.textContent = `$${memberSummary.fines || 0}`;

    // جدول الكتب المستعارة حالياً مع زر Renew Loan
    if (activeLoansBody) {
      if (!activeLoans.length) {
        activeLoansBody.innerHTML = `<tr><td colspan="5">No active borrowed books right now.</td></tr>`;
      } else {
        activeLoansBody.innerHTML = activeLoans
          .map((loan, idx) => {
            const renewals = Number(loan.renewedCount) || 0;
            const maxRenewed = renewals >= 2;
            const statusText = loan.status || (renewals > 0 ? "Renewed" : "Active");

            return `
              <tr>
                <td><strong>${loan.bookTitle}</strong></td>
                <td>${loan.borrowedDate}</td>
                <td>${loan.dueDate}</td>
                <td><span class="status-pill active">${statusText}</span></td>
                <td>
                  <button
                    type="button"
                    class="btn btn-outline btn-sm renew-loan-btn"
                    data-index="${idx}"
                    ${maxRenewed ? "disabled" : ""}
                  >
                    ${maxRenewed ? "Max Renewed" : "Renew (+14d)"}
                  </button>
                </td>
              </tr>
            `;
          })
          .join("");

        activeLoansBody.querySelectorAll(".renew-loan-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-index"));
            const loan = activeLoans[idx];
            if (!loan) return;

            const renewals = Number(loan.renewedCount) || 0;
            if (renewals >= 2) return;

            const parsedDue = new Date(loan.dueDate);
            const baseMs = Number.isNaN(parsedDue.getTime()) ? Date.now() : parsedDue.getTime();
            const newDueDate = new Date(baseMs + 14 * 86400000).toISOString().slice(0, 10);

            loan.dueDate = newDueDate;
            loan.renewedCount = renewals + 1;
            loan.status = "Renewed";

            localStorage.setItem("activeLoansData", JSON.stringify(activeLoans));

            memberSummary.nextDue = activeLoans[0]?.dueDate || newDueDate;
            memberSummary.personalNotifs = [
              `🔄 Renewed '${loan.bookTitle}' — new due date is ${newDueDate}.`,
              ...(memberSummary.personalNotifs || [])
            ];
            localStorage.setItem("memberSummary", JSON.stringify(memberSummary));
            syncNavbarSummary();
            renderDashboard();
          });
        });
      }
    }

    // جدول طلبات الاستعارة والحجوزات المسبقة
    if (requestsQueueBody) {
      const combinedItems = [
        ...borrowRequests.map((r) => ({
          id: r.id,
          bookId: r.bookId,
          kind: "request",
          bookTitle: r.bookTitle,
          typeLabel: "Borrow Request",
          dateLabel: r.requestedAt || "Recently",
          statusLabel: r.status || "Pending",
          pillClass: "pending",
          canBorrow: false
        })),
        ...preBookings.map((q) => {
          const matchedBook = books.find(
            (b) =>
              (q.bookId !== undefined && Number(b.id) === Number(q.bookId)) ||
              (b.title || "").trim().toLowerCase() === (q.bookTitle || "").trim().toLowerCase()
          );
          const isBookAvailable =
            Boolean(q.availableToBorrow) || (Number(matchedBook?.copies) || 0) > 0;

          return {
            id: q.id,
            bookId: q.bookId || matchedBook?.id,
            kind: "queue",
            bookTitle: q.bookTitle,
            typeLabel: "Pre-Booking Queue",
            dateLabel: q.createdAt || "Recently",
            statusLabel: isBookAvailable ? "Available" : (q.statusLabel || "In Queue"),
            pillClass: isBookAvailable ? "active" : "queue",
            canBorrow: isBookAvailable
          };
        })
      ];

      if (!combinedItems.length) {
        requestsQueueBody.innerHTML = `<tr><td colspan="5">No pending borrow requests or pre-bookings.</td></tr>`;
      } else {
        requestsQueueBody.innerHTML = combinedItems
          .map(
            (item) => `
              <tr>
                <td><strong>${item.bookTitle}</strong></td>
                <td>${item.typeLabel}</td>
                <td>${item.dateLabel}</td>
                <td><span class="status-pill ${item.pillClass}">${item.statusLabel}</span></td>
                <td>
                  <div class="row-actions">
                    ${
                      item.canBorrow
                        ? `<button
                            type="button"
                            class="btn btn-primary btn-sm borrow-now-btn"
                            data-id="${item.id}"
                            data-book-id="${item.bookId || ""}"
                            data-title="${item.bookTitle}"
                          >
                            Borrow
                          </button>`
                        : ""
                    }
                    <button
                      type="button"
                      class="btn btn-outline btn-sm cancel-item-btn"
                      data-id="${item.id}"
                      data-kind="${item.kind}"
                    >
                      Cancel
                    </button>
                  </div>
                </td>
              </tr>
            `
          )
          .join("");

        requestsQueueBody.querySelectorAll(".borrow-now-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const queueId = Number(btn.getAttribute("data-id"));
            const bId = Number(btn.getAttribute("data-book-id"));
            const bTitle = btn.getAttribute("data-title");

            const targetBook = books.find(
              (b) =>
                (bId && Number(b.id) === bId) ||
                (b.title || "").trim().toLowerCase() === (bTitle || "").trim().toLowerCase()
            );

            const allReqs = safeParse("borrowRequests", []);
            allReqs.push({
              id: Date.now(),
              bookId: targetBook ? targetBook.id : bId,
              bookTitle: targetBook ? targetBook.title : bTitle,
              username,
              requestedAt: new Date().toLocaleString(),
              status: "pending"
            });
            localStorage.setItem("borrowRequests", JSON.stringify(allReqs));

            preBookings = preBookings.filter((q) => Number(q.id) !== queueId);
            localStorage.setItem("preBookings", JSON.stringify(preBookings));

            borrowRequests = allReqs.filter((r) => (r.status || "pending") === "pending");
            renderDashboard();
          });
        });

        requestsQueueBody.querySelectorAll(".cancel-item-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const itemId = Number(btn.getAttribute("data-id"));
            const kind = btn.getAttribute("data-kind");

            if (kind === "request") {
              const allReqs = safeParse("borrowRequests", []);
              const updatedReqs = allReqs.filter((r) => Number(r.id) !== itemId);
              localStorage.setItem("borrowRequests", JSON.stringify(updatedReqs));
              borrowRequests = updatedReqs.filter((r) => (r.status || "pending") === "pending");
            } else {
              preBookings = preBookings.filter((q) => Number(q.id) !== itemId);
              localStorage.setItem("preBookings", JSON.stringify(preBookings));
            }

            renderDashboard();
          });
        });
      }
    }

    // قائمة الإشعارات الشخصية
    const notifsListEl = document.getElementById("memberNotifsList");
    if (notifsListEl) {
      const notifs = memberSummary.personalNotifs || [];
      notifsListEl.innerHTML = notifs.length
        ? notifs.map((n) => `<li>${n}</li>`).join("")
        : `<li>No new notifications.</li>`;
    }
  }

  const clearNotifsBtn = document.getElementById("clearNotifsBtn");
  if (clearNotifsBtn) {
    clearNotifsBtn.addEventListener("click", () => {
      memberSummary.personalNotifs = [];
      localStorage.setItem("memberSummary", JSON.stringify(memberSummary));
      syncNavbarSummary();
      renderDashboard();
    });
  }

  renderDashboard();
});

/* ===== RETURN BOOK ===== */
document.addEventListener("DOMContentLoaded", () => {
  const returnForm = document.getElementById("returnBookForm");
  const returnLoansBody = document.getElementById("returnActiveLoansBody");

  // يشتغل فقط في صفحة Return Book
  if (!returnForm && !returnLoansBody) return;

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  // 1) قراءة المستخدم وضبط الـ Navbar والـ Role
  const currentUser = safeParse("currentUser", null);

  let roleKey = "guest";
  let roleLabel = "Guest";

  if (currentUser) {
    const r = (currentUser.role || "").toLowerCase();
    if (r === "admin" || r === "librarian" || r === "l") {
      roleKey = "l";
      roleLabel = "Librarian";
    } else {
      roleKey = "m";
      roleLabel = "Member";
    }
  }

  document.querySelectorAll("[data-role]").forEach((el) => {
    const allowedRoles = (el.getAttribute("data-role") || "").toLowerCase().split(/\s+/);
    el.style.display = allowedRoles.includes(roleKey) ? "" : "none";
  });

  const loginBtn = document.getElementById("loginBtn");
  const memberMenuWrap = document.getElementById("memberMenuWrap");

  if (currentUser) {
    if (loginBtn) loginBtn.style.display = "none";
    if (memberMenuWrap) memberMenuWrap.style.display = "block";

    const username = currentUser.username || roleLabel;
    const avatarEl = document.getElementById("userAvatar");
    const nameEl = document.getElementById("userNameDisplay");
    const badgeEl = document.getElementById("userRoleBadge");
    const ddNameEl = document.getElementById("ddFullName");
    const ddIdEl = document.getElementById("ddMemberId");

    if (avatarEl) avatarEl.textContent = username.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = username;
    if (badgeEl) badgeEl.textContent = roleLabel;
    if (ddNameEl) ddNameEl.textContent = username;
    if (ddIdEl) {
      ddIdEl.textContent = `ID: ${currentUser.id || currentUser.membershipId || "LIB-2026"}`;
    }
  } else {
    if (loginBtn) loginBtn.style.display = "inline-flex";
    if (memberMenuWrap) memberMenuWrap.style.display = "none";
  }

  const memberTrigger = document.getElementById("memberTrigger");
  const memberDropdown = document.getElementById("memberDropdown");
  if (memberTrigger && memberDropdown) {
    memberTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = memberDropdown.classList.toggle("show");
      memberDropdown.style.display = isOpen ? "block" : "none";
    });
    document.addEventListener("click", () => {
      memberDropdown.classList.remove("show");
      memberDropdown.style.display = "none";
    });
    memberDropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }

  // 2) قراءة البيانات المشتركة
  const feedbackEl = document.getElementById("returnFeedback");
  function showReturnAlert(msg, type = "success") {
    if (!feedbackEl) return;
    feedbackEl.className = `return-alert ${type}`;
    feedbackEl.textContent = msg;
    feedbackEl.style.display = "block";
  }

  let books = safeParse("booksData", []);
  let activeLoans = safeParse("activeLoansData", []);
  const rawHistory = localStorage.getItem("borrowingHistory");
  let historyList =
    rawHistory !== null
      ? safeParse("borrowingHistory", [])
      : safeParse("borrowingHistoryData", []);

  let memberSummary = {
    activeLoans: 0,
    nextDue: "-",
    fines: 0,
    personalNotifs: []
  };
  const savedSummary = safeParse("memberSummary", null);
  if (savedSummary) memberSummary = { ...memberSummary, ...savedSummary };

  if (!Array.isArray(books)) books = [];
  if (!Array.isArray(activeLoans)) activeLoans = [];
  if (!Array.isArray(historyList)) historyList = [];
  if (!Array.isArray(memberSummary.personalNotifs)) memberSummary.personalNotifs = [];

  let returnedTodayCount = Number(localStorage.getItem("returnedTodayCount") || "0") || 0;

  const todayStr = new Date().toISOString().slice(0, 10);
  const selectEl = document.getElementById("returnBookSelect");
  const titleInputEl = document.getElementById("returnBookTitleInput");
  const dateInputEl = document.getElementById("returnDateInput");
  const conditionSelectEl = document.getElementById("returnConditionSelect");
  const finePreviewBox = document.getElementById("finePreviewBox");

  if (dateInputEl && !dateInputEl.value) {
    dateInputEl.value = todayStr;
  }

  function calculateOverdueFine(dueDateStr, returnDateStr) {
    if (!dueDateStr || !returnDateStr) return 0;
    const dueTime = new Date(dueDateStr).getTime();
    const retTime = new Date(returnDateStr).getTime();
    if (Number.isNaN(dueTime) || Number.isNaN(retTime)) return 0;
    const diffDays = Math.ceil((retTime - dueTime) / 86400000);
    return diffDays > 0 ? diffDays * 1 : 0;
  }

  function getConditionFine(condition) {
    const normalized = String(condition || "Good").trim().toLowerCase();
    if (normalized === "damaged" || normalized.includes("damage")) return 10;
    if (normalized === "minor wear" || normalized.includes("wear")) return 3;
    return 0;
  }

  function calculateTotalFine(dueDateStr, returnDateStr, condition) {
    const overdueFine = calculateOverdueFine(dueDateStr, returnDateStr);
    const conditionFine = getConditionFine(condition);
    return overdueFine + conditionFine;
  }

  function updateFinePreview() {
    if (!finePreviewBox) return;
    const chosenTitle = (titleInputEl?.value || "").trim() || selectEl?.value || "";
    const loan = activeLoans.find(
      (l) => (l.bookTitle || "").toLowerCase() === chosenTitle.toLowerCase()
    );
    const retDate = dateInputEl?.value || todayStr;
    const condVal = conditionSelectEl?.value || "Good";

    const overdueFine = loan ? calculateOverdueFine(loan.dueDate, retDate) : 0;
    const conditionFine = getConditionFine(condVal);
    const totalFine = overdueFine + conditionFine;

    const reasons = [];
    if (overdueFine > 0) reasons.push(`Overdue: $${overdueFine}`);
    if (conditionFine > 0) reasons.push(`${condVal}: $${conditionFine}`);

    const summaryText = reasons.length ? reasons.join(" + ") : "On Time & Good Condition";
    finePreviewBox.innerHTML = `Estimated Fine: <strong>$${totalFine}</strong> (${summaryText})`;
  }

  function saveAllReturnState() {
    localStorage.setItem("booksData", JSON.stringify(books));
    localStorage.setItem("activeLoansData", JSON.stringify(activeLoans));
    localStorage.setItem("borrowingHistory", JSON.stringify(historyList));
    localStorage.setItem("returnedTodayCount", String(returnedTodayCount));

    memberSummary.activeLoans = activeLoans.length;
    memberSummary.nextDue = activeLoans[0]?.dueDate || "None";
    localStorage.setItem("memberSummary", JSON.stringify(memberSummary));
  }

  function renderReturnPage() {
    const activeCountEl = document.getElementById("retActiveCount");
    const todayCountEl = document.getElementById("retTodayCount");
    const finesTotalEl = document.getElementById("retFinesTotal");

    const totalFines = historyList.reduce((sum, item) => sum + (Number(item.fine) || 0), 0);

    if (activeCountEl) activeCountEl.textContent = activeLoans.length;
    if (todayCountEl) todayCountEl.textContent = returnedTodayCount;
    if (finesTotalEl) finesTotalEl.textContent = `$${totalFines}`;

    const ddLoansEl = document.getElementById("ddLoansCount");
    const ddDueEl = document.getElementById("ddDueDate");
    const ddFinesEl = document.getElementById("ddFines");
    const ddNotifsEl = document.getElementById("ddPersonalNotifs");

    if (ddLoansEl) ddLoansEl.textContent = activeLoans.length;
    if (ddDueEl) ddDueEl.textContent = activeLoans[0]?.dueDate || "None";
    if (ddFinesEl) ddFinesEl.textContent = `$${totalFines}`;
    if (ddNotifsEl) {
      ddNotifsEl.innerHTML = memberSummary.personalNotifs.length
        ? memberSummary.personalNotifs.map((msg) => `<li>${msg}</li>`).join("")
        : `<li>No new notifications.</li>`;
    }

    // تحديث قائمة الاختيار
    if (selectEl) {
      if (!activeLoans.length) {
        selectEl.innerHTML = `<option value="">No active loans available</option>`;
      } else {
        selectEl.innerHTML = activeLoans
          .map((l) => `<option value="${l.bookTitle}">${l.bookTitle} (Due: ${l.dueDate})</option>`)
          .join("");
      }
    }

    // تحديث جدول الكتب المستعارة حالياً
    if (returnLoansBody) {
      if (!activeLoans.length) {
        returnLoansBody.innerHTML = `<tr><td colspan="5">No active borrowed books to return.</td></tr>`;
      } else {
        returnLoansBody.innerHTML = activeLoans
          .map(
            (loan, idx) => `
              <tr>
                <td><strong>${loan.bookTitle}</strong></td>
                <td>${loan.borrowedDate || "-"}</td>
                <td>${loan.dueDate || "-"}</td>
                <td><span class="status-pill active">${loan.status || "Active"}</span></td>
                <td>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm quick-return-btn"
                    data-index="${idx}"
                  >
                    Return Now
                  </button>
                </td>
              </tr>
            `
          )
          .join("");

        returnLoansBody.querySelectorAll(".quick-return-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-index"));
            const loan = activeLoans[idx];
            if (!loan) return;
            processBookReturn(
              loan.bookTitle,
              dateInputEl?.value || todayStr,
              conditionSelectEl?.value || "Good"
            );
          });
        });
      }
    }

    updateFinePreview();
  }

  function processBookReturn(bookTitleRaw, returnDateStr, condition) {
    const cleanTitle = (bookTitleRaw || "").trim();
    if (!cleanTitle) {
      showReturnAlert("Please select or enter a book title to return.", "warning");
      return;
    }

    const loanIndex = activeLoans.findIndex(
      (l) => (l.bookTitle || "").toLowerCase() === cleanTitle.toLowerCase()
    );

    const matchedLoan = loanIndex !== -1 ? activeLoans[loanIndex] : null;
    const fine = calculateTotalFine(matchedLoan?.dueDate, returnDateStr, condition);

    // إزالة القرض من القائمة النشطة لو موجود
    if (loanIndex !== -1) {
      activeLoans.splice(loanIndex, 1);
    }

    // زيادة نسخة في الكتالوج إذا الكتاب موجود
    const bookObj = books.find(
      (b) => (b.title || "").toLowerCase() === cleanTitle.toLowerCase()
    );
    if (bookObj) {
      bookObj.copies = (Number(bookObj.copies) || 0) + 1;
    }

    // تحديث أو إضافة سجل في Borrowing History
    const existingHistIndex = historyList.findIndex((h) => {
      const hTitle = (h.bookTitle || h.title || "").toLowerCase();
      const hStatus = (h.status || "").toLowerCase();
      return hTitle === cleanTitle.toLowerCase() && hStatus !== "returned";
    });

    if (existingHistIndex !== -1) {
      historyList[existingHistIndex].bookTitle = historyList[existingHistIndex].bookTitle || cleanTitle;
      historyList[existingHistIndex].returnedDate = returnDateStr;
      historyList[existingHistIndex].condition = condition;
      historyList[existingHistIndex].fine = fine;
      historyList[existingHistIndex].status = "Returned";
    } else {
      historyList.unshift({
        id: Date.now(),
        bookTitle: bookObj ? bookObj.title : cleanTitle,
        author: bookObj ? bookObj.author : "Library Catalog",
        borrowedDate: matchedLoan?.borrowedDate || returnDateStr,
        dueDate: matchedLoan?.dueDate || returnDateStr,
        returnedDate: returnDateStr,
        condition,
        fine,
        status: "Returned"
      });
    }

    returnedTodayCount += 1;
    const totalFinesNow = historyList.reduce((sum, item) => sum + (Number(item.fine) || 0), 0);
    memberSummary.fines = totalFinesNow;
    memberSummary.personalNotifs = [
      `↩ Returned '${bookObj ? bookObj.title : cleanTitle}' (${condition})${fine > 0 ? ` · Fine: $${fine}` : ""}.`,
      ...memberSummary.personalNotifs
    ];

    saveAllReturnState();
    if (titleInputEl) titleInputEl.value = "";

    showReturnAlert(
      `Book "${bookObj ? bookObj.title : cleanTitle}" returned (${condition}). Fine: $${fine}.`
    );
    renderReturnPage();
  }

  selectEl?.addEventListener("change", () => {
    if (titleInputEl && selectEl.value) {
      titleInputEl.value = selectEl.value;
    }
    updateFinePreview();
  });

  titleInputEl?.addEventListener("input", updateFinePreview);
  dateInputEl?.addEventListener("change", updateFinePreview);
  conditionSelectEl?.addEventListener("change", updateFinePreview);

  returnForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const titleVal = (titleInputEl?.value || "").trim() || (selectEl?.value || "").trim();
    const retDateVal = dateInputEl?.value || todayStr;
    const condVal = conditionSelectEl?.value || "Good";
    processBookReturn(titleVal, retDateVal, condVal);
  });

  renderReturnPage();
});

/* ===== PRE-BOOKING AVAILABILITY NOTIFICATION ===== */
function notifyQueueWhenAvailable(bookObj) {
  if (!bookObj) return;
  const copies = Number(bookObj.copies) || 0;
  if (copies <= 0) return;

  let preBookings = [];
  let memberSummary = {
    activeLoans: 0,
    nextDue: "-",
    fines: 0,
    personalNotifs: []
  };

  try {
    preBookings = JSON.parse(localStorage.getItem("preBookings") || "[]");
    const savedSummary = JSON.parse(localStorage.getItem("memberSummary") || "null");
    if (savedSummary) {
      memberSummary = { ...memberSummary, ...savedSummary };
    }
  } catch {
    preBookings = [];
  }

  if (!Array.isArray(preBookings) || !preBookings.length) return;
  if (!Array.isArray(memberSummary.personalNotifs)) memberSummary.personalNotifs = [];

  const bookTitleLower = (bookObj.title || "").trim().toLowerCase();
  const matchingQueue = preBookings.filter((q) => {
    const sameId = q.bookId !== undefined && Number(q.bookId) === Number(bookObj.id);
    const sameTitle = (q.bookTitle || "").trim().toLowerCase() === bookTitleLower;
    return sameId || sameTitle;
  });

  if (!matchingQueue.length) return;

  matchingQueue.forEach((q) => {
    const targetMember = q.username ? ` (${q.username})` : "";
    const msg = `🎉 Good news${targetMember}! '${bookObj.title}' is now available (${copies} ${copies === 1 ? "copy" : "copies"}).`;
    if (!memberSummary.personalNotifs.includes(msg)) {
      memberSummary.personalNotifs.unshift(msg);
    }
  });

  localStorage.setItem("memberSummary", JSON.stringify(memberSummary));
}


/* ===== UNIVERSAL USER DROPDOWN & LOGOUT FIX ===== */
document.addEventListener("DOMContentLoaded", () => {
  const trigger = document.getElementById("memberTrigger");
  const dropdown = document.getElementById("memberDropdown");
  const logout = document.getElementById("logoutBtn");

  if (trigger && dropdown) {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = dropdown.classList.toggle("show");
      dropdown.style.display = isOpen ? "block" : "none";
    });

    dropdown.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    document.addEventListener("click", () => {
      dropdown.classList.remove("show");
      dropdown.style.display = "none";
    });
  }

  if (logout) {
    logout.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }
});
