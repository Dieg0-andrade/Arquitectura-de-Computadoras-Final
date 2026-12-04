# Estado de Bell con Qiskit

Este ejercicio construye y simula un circuito cuántico de **dos qubits** que prepara el estado de Bell

    |Phi+> = (|00> + |11>) / sqrt(2)

y muestra los resultados de sus mediciones.

## Requisitos

- Python 3.10 o superior (CPython de 64 bits).
- pip.
- Las dependencias declaradas en el archivo raíz requirements.txt.

No se necesita una cuenta de IBM Quantum ni acceso a un computador cuántico físico: el experimento se ejecuta localmente mediante Qiskit Aer.

## Instalación

Desde la carpeta raíz del repositorio, crea y activa un entorno virtual.

### Windows (PowerShell)

    py -3.11 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install --upgrade pip
    python -m pip install -r requirements.txt

Si PowerShell bloquea la activación, también puedes ejecutar el entorno desde CMD:

    .venv\Scripts\activate.bat

### Linux / macOS

    python3 -m venv .venv
    source .venv/bin/activate
    python -m pip install --upgrade pip
    python -m pip install -r requirements.txt

## Ejecución

Desde la raíz del repositorio:

    python cuantica/bell_state.py

El programa ejecuta **1024 mediciones** con AerSimulator, imprime los conteos y porcentajes de los cuatro resultados posibles. También genera automáticamente:

- cuantica/circuito.png: diagrama del circuito cuántico.
- cuantica/histograma.png: histograma de las mediciones.

La semilla del simulador está fijada en el script para que la ejecución sea reproducible con las mismas versiones de dependencias.

## Circuito implementado

1. Se inicializan dos qubits en el estado |00>.
2. Se aplica una puerta Hadamard (H) al qubit 0, creando una superposición.
3. Se aplica una puerta CNOT con el qubit 0 como control y el qubit 1 como objetivo.
4. Se agrega una barrera para separar la preparación del estado y la medición.
5. Se miden ambos qubits y se guardan los resultados en dos bits clásicos.

El estado ideal preparado es:

    (|00> + |11>) / sqrt(2)

## Resultado esperado

En un circuito ideal, las únicas mediciones posibles son:

- 00: aproximadamente el 50 %.
- 11: aproximadamente el 50 %.
- 01: 0 %.
- 10: 0 %.

Los conteos de 00 y 11 pueden variar ligeramente por el muestreo de las 1024 mediciones. El programa valida que se hayan realizado las 1024 mediciones, que aparezcan ambos resultados correlacionados y que no aparezcan 01 ni 10.
