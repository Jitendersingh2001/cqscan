// Another test file with more issues
class BadClass {
    doEverything() {
        // This violates SRP
        this.handleUser();
        this.saveToDatabase();
        this.sendEmail();
        this.generateReport();
        this.logActivity();
        
        // Magic number
        const timeout = 30000;
        
        // Nested complexity
        if (true) {
            if (true) {
                if (true) {
                    if (true) {
                        console.log("Too deep");
                    }
                }
            }
        }
        
        // TODO: Refactor this mess
    }
    
    handleUser() {}
    saveToDatabase() {}
    sendEmail() {}
    generateReport() {}
    logActivity() {}
}
