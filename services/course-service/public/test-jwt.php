<?php

$h = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9";
$p = "eyJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjgwMDAvYXBpL3YxL2F1dGgvcmVnaXN0ZXIiLCJpYXQiOjE3NzkyMDgyNTQsImV4cCI6MTc3OTIxMTg1NCwibmJmIjoxNzc5MjA4MjU0LCJqdGkiOiJrYmdLOXYwN0FURmZkd29WIiwic3ViIjoiNiIsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjciLCJyb2xlIjoibWVudG9yIiwibmFtZSI6IkFudmFyX1NvbGl5ZXYifQ";
$sig = "czQaG7c6BOTF_a4QtqQQy58XnFNFVlK8qJiPQ-lFnjs";

$sec = "LBpxTNK1sNahHhEdl9wHWX9dFWOMz2rtz3bmlNrx9vpy4M2RI5wiHaVWdvgK1wvs";

function b64($d) {
    return rtrim(strtr(base64_encode($d), "+/", "-_"), "=");
}

echo "Expected Signature: " . $sig . "\n";
echo "Plain secret signature: " . b64(hash_hmac("sha256", "$h.$p", $sec, true)) . "\n";

// Let's also check if it uses base64_decode of the secret?
// Wait, sometimes Lcobucci jwt library does utf8_encode or uses HMAC key object.
echo "Base64 decoded secret signature: " . b64(hash_hmac("sha256", "$h.$p", base64_decode($sec), true)) . "\n";
