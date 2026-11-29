const SESSION_MARKER = "ritmo:authenticated";

let signingOut = false;

export function setSigningOut(value: boolean) {
    signingOut = value;
}

export function isSigningOut() {
    return signingOut;
}

export function rememberSession() {
    try {
        localStorage.setItem(SESSION_MARKER, "true");
    } catch {
        //storage indisponivel
    }
}

export function forgetSession() {
    try {
        localStorage.removeItem(SESSION_MARKER);
    } catch {
        //storage indisponivel
    }
}

export function hadSession() {
    try {
        return localStorage.getItem(SESSION_MARKER) === "true";
    } catch {
        return false;
    }
}