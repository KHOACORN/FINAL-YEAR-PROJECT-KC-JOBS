// Test URL decoding
const email = "vanhongnak%40gmail.com";
const decoded = decodeURIComponent(email);
console.log("Original:", email);
console.log("Decoded:", decoded);
console.log("Are they equal to vanhongnak@gmail.com?", decoded === "vanhongnak@gmail.com");