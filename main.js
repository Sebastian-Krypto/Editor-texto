class Nodo {
    constructor(dato) {
        this.dato = dato;
        this.siguiente = null;
    }
}

class ListaEnlazada {
    constructor() {
        this.cabeza = null;
    }

    agregarFinal(caracter) {
        const nuevo = new Nodo(caracter);

        if (!this.cabeza) {
            this.cabeza = nuevo;
            return;
        }

        let actual = this.cabeza;
        while (actual.siguiente) actual = actual.siguiente;
        actual.siguiente = nuevo;
    }

    longitud() {
        let c = 0;
        let actual = this.cabeza;
        while (actual) {
            c++;
            actual = actual.siguiente;
        }
        return c;
    }

    aString() {
        let texto = "";
        let actual = this.cabeza;
        while (actual) {
            texto += actual.dato;
            actual = actual.siguiente;
        }
        return texto;
    }

    desdeString(texto) {
        this.cabeza = null;
        for (let i = 0; i < texto.length; i++) {
            this.agregarFinal(texto[i]);
        }
    }

    borrarUltimos(n) {
        const largo = this.longitud();

        if (n >= largo) {
            this.cabeza = null;
            return;
        }

        let actual = this.cabeza;
        for (let i = 1; i < largo - n; i++) {
            actual = actual.siguiente;
        }
        actual.siguiente = null;
    }
}

class NodoPila {
    constructor(dato) {
        this.dato = dato;
        this.siguiente = null;
    }
}

class Pila {
    constructor() {
        this.tope = null;
    }

    push(valor) {
        const nuevo = new NodoPila(valor);
        nuevo.siguiente = this.tope;
        this.tope = nuevo;
    }

    pop() {
        if (!this.tope) return null;
        const valor = this.tope.dato;
        this.tope = this.tope.siguiente;
        return valor;
    }

    estaVacia() {
        return this.tope === null;
    }

    vaciar() {
        this.tope = null;
    }
}

class EditorTexto {
    constructor() {
        this.documento = new ListaEnlazada();
        this.historial = new Pila();
        this.rehacer = new Pila();
    }

    guardarEstado() {
        this.historial.push(this.documento.aString());
        this.rehacer.vaciar();
    }

    escribir(texto) {
        this.guardarEstado();
        for (let i = 0; i < texto.length; i++) {
            this.documento.agregarFinal(texto[i]);
        }
    }

    borrar(n) {
        this.guardarEstado();
        this.documento.borrarUltimos(n);
    }

    buscar(texto) {
        const doc = this.documento.aString();
        const pos = doc.indexOf(texto);

        if (pos === -1) console.log("No encontrado");
        else console.log(`Encontrado en la posicion ${pos + 1}`);
    }

    reemplazar(viejo, nuevo) {
        const doc = this.documento.aString();
        const pos = doc.indexOf(viejo);

        if (pos === -1) return;

        this.guardarEstado();

        const nuevoDoc =
            doc.substring(0, pos) +
            nuevo +
            doc.substring(pos + viejo.length);

        this.documento.desdeString(nuevoDoc);
    }

    deshacer() {
        if (this.historial.estaVacia()) return;

        this.rehacer.push(this.documento.aString());
        this.documento.desdeString(this.historial.pop());
    }

    rehacerAccion() {
        if (this.rehacer.estaVacia()) return;

        this.historial.push(this.documento.aString());
        this.documento.desdeString(this.rehacer.pop());
    }

    mostrar() {
        const texto = this.documento.aString();
        console.log(texto === "" ? "(vacio)" : texto);
    }
}

const fs = require("fs");

const archivo = process.argv[2];
const contenido = fs.readFileSync(archivo, "utf8");
const lineas = contenido.split(/\r?\n/);

const editor = new EditorTexto();

for (let linea of lineas) {
    if (!linea.trim()) continue;

    if (linea.startsWith("ESCRIBIR ")) {
        editor.escribir(linea.substring(9));
    } else if (linea.startsWith("BORRAR ")) {
        editor.borrar(parseInt(linea.substring(7)));
    } else if (linea.startsWith("BUSCAR ")) {
        editor.buscar(linea.substring(7));
    } else if (linea.startsWith("REEMPLAZAR ")) {
        const p = linea.split(" ");
        editor.reemplazar(p[1], p[2]);
    } else if (linea === "DESHACER") {
        editor.deshacer();
    } else if (linea === "REHACER") {
        editor.rehacerAccion();
    } else if (linea === "MOSTRAR") {
        editor.mostrar();
    }
}
