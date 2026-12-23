---
'@solana/codecs-strings': patch
---

Fix `getBaseXCodec` and `getBaseXResliceCodec` for alphabets that contain regular expression characters such as `-`, `]`, `^` or `.`. A base64url alphabet ending in `-_` rejected valid strings and accepted invalid ones, and an alphabet whose first character is `.` encoded every character as a leading zero.
