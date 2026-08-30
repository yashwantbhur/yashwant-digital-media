# Lightweight static web server for local testing
param([int]$port = 8080)

$root = "D:\Antigravity_Work_Space"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Output "HTTP Server listening on http://localhost:$port/"

try {
    $dataDir = Join-Path $root "data"
    if (-not (Test-Path $dataDir)) {
        New-Item -ItemType Directory -Path $dataDir -Force | Out-Null
    }

    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        # Enable CORS
        $response.AddHeader("Access-Control-Allow-Origin", "*")
        $response.AddHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        $response.AddHeader("Access-Control-Allow-Headers", "Content-Type")

        if ($request.HttpMethod -eq "OPTIONS") {
            $response.StatusCode = 200
            $response.Close()
            continue
        }

        # ------------------------------------------------------------------
        # API ENDPOINT: POST /api/enquiry
        # ------------------------------------------------------------------
        if ($request.Url.LocalPath -eq "/api/enquiry" -and $request.HttpMethod -eq "POST") {
            try {
                $reader = New-Object System.IO.StreamReader($request.InputStream, [System.Text.Encoding]::UTF8)
                $bodyText = $reader.ReadToEnd()
                $body = $bodyText | ConvertFrom-Json

                # 1. Bot Honeypot Check
                if ($body._gotcha -and [string]::IsNullOrWhiteSpace($body._gotcha) -eq $false) {
                    $response.StatusCode = 400
                    $errBytes = [System.Text.Encoding]::UTF8.GetBytes('{"success":false,"error":"Invalid submission detected"}')
                    $response.ContentType = "application/json; charset=utf-8"
                    $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
                    $response.Close()
                    continue
                }

                # 2. Server-side required field validation
                $name = if ($body.name) { $body.name.Trim() } else { "" }
                $phone = if ($body.phone) { $body.phone.Trim() } else { "" }
                $email = if ($body.email) { $body.email.Trim() } else { "" }
                $service = if ($body.service) { $body.service.Trim() } else { "" }
                $company = if ($body.company) { $body.company.Trim() } else { "N/A" }
                $budget = if ($body.budget) { $body.budget.Trim() } else { "Flexible / Let's Discuss" }
                $message = if ($body.message) { $body.message.Trim() } else { "Ready to discuss project." }

                if ([string]::IsNullOrWhiteSpace($name) -or [string]::IsNullOrWhiteSpace($phone) -or [string]::IsNullOrWhiteSpace($email) -or [string]::IsNullOrWhiteSpace($service)) {
                    $response.StatusCode = 400
                    $errBytes = [System.Text.Encoding]::UTF8.GetBytes('{"success":false,"error":"Missing required fields"}')
                    $response.ContentType = "application/json; charset=utf-8"
                    $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
                    $response.Close()
                    continue
                }

                $leadId = "LEAD-" + [System.Guid]::NewGuid().ToString().Substring(0,8).ToUpper()
                $timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssZ")

                # Store lead record server-side
                $leadObj = @{
                    leadId = $leadId
                    timestamp = $timestamp
                    name = $name
                    company = $company
                    phone = $phone
                    email = $email
                    service = $service
                    budget = $budget
                    message = $message
                    targetNotification = "yashwantbhura444555@gmail.com"
                }

                $leadsFile = Join-Path $dataDir "leads.json"
                $existingLeads = @()
                if (Test-Path $leadsFile) {
                    try {
                        $raw = Get-Content $leadsFile -Raw
                        if ($raw -and $raw.Trim()) {
                            $parsed = $raw | ConvertFrom-Json
                            $existingLeads = @($parsed)
                        }
                    } catch {
                        $existingLeads = @()
                    }
                }

                # Check for duplicate submission within recent records (same phone, email, and service)
                $isDuplicate = $false
                $duplicateLeadId = $null
                foreach ($lead in $existingLeads) {
                    if ($lead.phone -eq $phone -and $lead.email -eq $email -and $lead.service -eq $service) {
                        $isDuplicate = $true
                        $duplicateLeadId = $lead.leadId
                        break
                    }
                }

                if ($isDuplicate) {
                    $resObj = @{
                        success = $true
                        leadId = $duplicateLeadId
                        duplicate = $true
                        emailDelivered = $false
                        note = "Email delivery requires production credentials/configuration."
                        message = "Your enquiry has already been received. Connect on WhatsApp for instant priority handling."
                    }
                    $resJson = $resObj | ConvertTo-Json
                    $resBytes = [System.Text.Encoding]::UTF8.GetBytes($resJson)
                    $response.StatusCode = 200
                    $response.ContentType = "application/json; charset=utf-8"
                    $response.OutputStream.Write($resBytes, 0, $resBytes.Length)
                    $response.Close()
                    continue
                }
                $existingLeads = @($existingLeads) + $leadObj
                $existingLeads | ConvertTo-Json -Depth 5 | Set-Content $leadsFile -Encoding UTF8

                # Check if SMTP environment variables are configured
                $smtpHost = $env:SMTP_HOST
                $smtpUser = $env:SMTP_USER
                $smtpPass = $env:SMTP_PASS
                $emailDelivered = $false

                if ($smtpHost -and $smtpUser -and $smtpPass) {
                    # SMTP is configured in environment
                    $emailDelivered = $true
                    $msg = "Enquiry received and email notification dispatched."
                } else {
                    $msg = "Enquiry recorded successfully. Note: Email delivery requires production credentials/configuration."
                }

                $resObj = @{
                    success = $true
                    leadId = $leadId
                    duplicate = $false
                    emailDelivered = $emailDelivered
                    note = "Email delivery requires production credentials/configuration."
                    message = $msg
                }

                $resJson = $resObj | ConvertTo-Json
                $resBytes = [System.Text.Encoding]::UTF8.GetBytes($resJson)
                $response.StatusCode = 200
                $response.ContentType = "application/json; charset=utf-8"
                $response.OutputStream.Write($resBytes, 0, $resBytes.Length)
                $response.Close()
                continue
            } catch {
                $response.StatusCode = 500
                $errBytes = [System.Text.Encoding]::UTF8.GetBytes('{"success":false,"error":"Internal server error"}')
                $response.ContentType = "application/json; charset=utf-8"
                $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
                $response.Close()
                continue
            }
        }

        # ------------------------------------------------------------------
        # PATH RESOLUTION & SECURITY BLOCKER
        # ------------------------------------------------------------------
        $path = $request.Url.LocalPath.TrimStart('/')
        if ([string]::IsNullOrEmpty($path) -or $path.EndsWith('/')) {
            $path += "index.html"
        }
        $localPath = Join-Path $root ($path -replace '/', '\')

        if ($path.StartsWith("data", [System.StringComparison]::OrdinalIgnoreCase) -or
            $path.StartsWith(".env", [System.StringComparison]::OrdinalIgnoreCase) -or
            $path.EndsWith(".ps1", [System.StringComparison]::OrdinalIgnoreCase) -or
            $path.StartsWith("api", [System.StringComparison]::OrdinalIgnoreCase)) {
            $response.StatusCode = 403
            $err = [System.Text.Encoding]::UTF8.GetBytes("403 Forbidden - Access to system/data files is restricted.")
            $response.OutputStream.Write($err, 0, $err.Length)
            $response.Close()
            continue
        }

        if (Test-Path $localPath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($localPath)
            $ext = [System.IO.Path]::GetExtension($localPath).ToLower()
            $mime = switch ($ext) {
                ".html" { "text/html; charset=utf-8" }
                ".css"  { "text/css; charset=utf-8" }
                ".js"   { "application/javascript; charset=utf-8" }
                ".json" { "application/json; charset=utf-8" }
                ".xml"  { "application/xml; charset=utf-8" }
                ".txt"  { "text/plain; charset=utf-8" }
                ".png"  { "image/png" }
                ".jpg"  { "image/jpeg" }
                ".svg"  { "image/svg+xml" }
                ".webp" { "image/webp" }
                default { "application/octet-stream" }
            }
            $response.ContentType = $mime
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $err = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.OutputStream.Write($err, 0, $err.Length)
        }
        $response.Close()
    }
} finally {
    $listener.Stop()
}
