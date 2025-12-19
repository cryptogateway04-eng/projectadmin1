// ============================================
// ADMIN DASHBOARD SCRIPT
// ============================================

const CONFIG = {
  SUPABASE_URL: "https://yjphbndhdwtdrikpdomg.supabase.co", // Example: https://xxxxx.supabase.co
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlqcGhibmRoZHd0ZHJpa3Bkb21nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxMDI5MjUsImV4cCI6MjA4MTY3ODkyNX0.7WifAlkea64naBMvZyWVNjZ0FoDicjOMlqSff4EYwWs",
}

let supabaseClient = null

// Initialize Supabase
function initSupabase() {
  if (typeof window.supabase === "undefined") {
    console.error("[v0] Supabase library not loaded")
    return false
  }

  try {
    supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY)
    console.log("[v0] Supabase initialized for admin")
    return true
  } catch (error) {
    console.error("[v0] Supabase initialization error:", error)
    return false
  }
}

// Load payments from database
async function loadPayments() {
  if (!supabaseClient) {
    if (!initSupabase()) {
      document.getElementById("paymentsTableBody").innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                            <path d="M24 44C35.0457 44 44 35.0457 44 24C44 12.9543 35.0457 4 24 4C12.9543 4 4 12.9543 4 24C4 35.0457 12.9543 44 24 44Z" stroke="currentColor" stroke-width="2"/>
                            <path d="M24 16V24M24 32H24.02" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        <p>Please configure Supabase credentials in admin-script.js</p>
                    </td>
                </tr>
            `
      return
    }
  }

  try {
    const { data: payments, error } = await supabaseClient
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Error loading payments:", error)
      throw error
    }

    console.log("[v0] Loaded payments:", payments)

    // Update stats
    document.getElementById("totalSubmissions").textContent = payments.length

    const today = new Date().toDateString()
    const todayCount = payments.filter((p) => new Date(p.created_at).toDateString() === today).length
    document.getElementById("todaySubmissions").textContent = todayCount

    if (payments.length > 0) {
      const latestTime = new Date(payments[0].created_at)
      document.getElementById("latestUpdate").textContent = latestTime.toLocaleTimeString()
    }

    // Render table
    const tbody = document.getElementById("paymentsTableBody")

    if (payments.length === 0) {
      tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                            <path d="M24 44C35.0457 44 44 35.0457 44 24C44 12.9543 35.0457 4 24 4C12.9543 4 4 12.9543 4 24C4 35.0457 12.9543 44 24 44Z" stroke="currentColor" stroke-width="2"/>
                            <path d="M24 16V24M24 32H24.02" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        <p>No payment submissions yet</p>
                    </td>
                </tr>
            `
    } else {
      tbody.innerHTML = payments
        .map((payment) => {
          const date = new Date(payment.created_at).toLocaleDateString()
          const receiptUrl = payment.receipt_url || ''

          const receiptCell = receiptUrl
            ? `<a href="${receiptUrl}" target="_blank" class="receipt-link"><img class="receipt-thumb" src="${receiptUrl}" alt="Receipt"></a>`
            : '<span class="no-receipt">—</span>'

          return `
                <tr>
                    <td class="col-date">${date}</td>
                    <td class="col-name">${payment.name || ''}</td>
                    <td class="col-email">${payment.email || ''}</td>
                    <td class="col-phone">${payment.phone || ''}</td>
                    <td class="col-amount"><strong>${payment.amount || ''}</strong></td>
                    <td class="col-receipt">${receiptCell}</td>
                </tr>
            `
        })
        .join('')
    }
  } catch (error) {
    console.error("[v0] Error loading payments:", error)
    document.getElementById("paymentsTableBody").innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                        <path d="M24 44C35.0457 44 44 35.0457 44 24C44 12.9543 35.0457 4 24 4C12.9543 4 4 12.9543 4 24C4 35.0457 12.9543 44 24 44Z" stroke="currentColor" stroke-width="2"/>
                        <path d="M24 16V24M24 32H24.02" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <p>Error loading payments. Please check console for details.</p>
                </td>
            </tr>
        `
  }
}

function refreshData() {
  loadPayments()
}

// Load payments on page load
if (document.getElementById("paymentsTableBody")) {
  loadPayments()

  // Auto-refresh every 30 seconds
  setInterval(loadPayments, 30000)
}
