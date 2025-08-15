// Test file with intentional issues
function badFunction() {
    console.log("This is a test");
    if (true) {
        if (true) {
            if (true) {
                if (true) {
                    console.log("Too much nesting");
                }
            }
        }
    }
    
    const magicNumber = 12345;
    console.log(magicNumber);
    
    // TODO: Fix this later
}
