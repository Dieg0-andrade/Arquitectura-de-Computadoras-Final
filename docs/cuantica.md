## Teoría

### Qubits, amplitudes y medición

Un bit clásico puede guardar 0 o 1. Un qubit puede prepararse en una superposición de los estados de base |0⟩ y |1⟩:

    |ψ⟩ = α|0⟩ + β|1⟩

α y β son amplitudes complejas que cumplen |α|² + |β|² = 1. Al medir en la base computacional, la probabilidad de obtener 0 es |α|² y la de obtener 1 es |β|². Después de la medición, el qubit queda en el estado correspondiente al resultado.

La esfera de Bloch representa el estado puro de un qubit. El polo norte corresponde a |0⟩ y el sur a |1⟩. En el ecuador, ambos resultados tienen igual probabilidad. La posición alrededor del ecuador indica la fase relativa. Por ejemplo, |+⟩ y |−⟩ ocupan puntos opuestos del ecuador. Si aplicamos H antes de medir, |+⟩ se transforma en |0⟩ y |−⟩ en |1⟩. Así se observa el efecto de la fase.

Un registro de n qubits tiene 2ⁿ estados de base. Con dos qubits son |00⟩, |01⟩, |10⟩ y |11⟩. Una superposición puede asignar una amplitud a cada uno. Cada ejecución medida entrega una sola cadena de dos bits.

### Puertas del circuito

X intercambia |0⟩ y |1⟩. H crea la superposición de nuestro circuito. S y T cambian la fase de la amplitud de |1⟩ en π/2 y π/4, respectivamente. CNOT invierte el qubit objetivo cuando el control vale 1. Las cinco matrices aparecen en la tabla bilingüe de abajo. El circuito de Bell del equipo utiliza H y CNOT.

### Preparación del estado de Bell

Usamos el orden de Qiskit |q1 q0⟩. El qubit 0 está a la derecha.

1. **Inicio.** Ambos qubits comienzan en cero. El estado es |00⟩.
2. **Hadamard.** `h(0)` coloca q0 en superposición y q1 sigue en cero. El estado conjunto pasa a ser (|00⟩ + |01⟩)/√2.
3. **CNOT.** `cx(0, 1)` usa q0 como control y q1 como objetivo. En |00⟩ el control vale 0 y el término se conserva. En |01⟩ el control vale 1 y el objetivo cambia a 1, así que ese término se convierte en |11⟩.
4. **Estado de Bell.** El resultado es |Φ⁺⟩ = (|00⟩ + |11⟩)/√2. Es un estado entrelazado: al medir en esta base, el resultado individual de cada qubit es aleatorio y ambos siempre coinciden en la simulación ideal.
5. **Medición.** Cada ejecución produce 00 o 11 con probabilidad de ½ cada uno. Las probabilidades de 01 y 10 son cero. En 1024 ejecuciones esperamos alrededor de 512 resultados de cada tipo permitido. Los conteos pueden variar por muestreo.

## Theory

### Qubits, amplitudes and measurement

A classical bit stores 0 or 1. A qubit can be prepared in a superposition of the basis states |0⟩ and |1⟩:

    |ψ⟩ = α|0⟩ + β|1⟩

The complex amplitudes α and β satisfy |α|² + |β|² = 1. A measurement in the computational basis gives 0 with probability |α|² and 1 with probability |β|². After measurement, the qubit is in the state corresponding to the observed result.

The Bloch sphere represents the pure state of one qubit. The north pole represents |0⟩ and the south pole represents |1⟩. Points on the equator give equal probabilities for 0 and 1. The position around the equator records the relative phase. For example, |+⟩ and |−⟩ lie at opposite points on the equator. Applying H before measurement maps |+⟩ to |0⟩ and |−⟩ to |1⟩, making the effect of their different phases observable.

A register of n qubits has 2ⁿ basis states. For two qubits these are |00⟩, |01⟩, |10⟩ and |11⟩. A superposition can assign an amplitude to each basis state. Each measured run produces one two-bit string.

### Quantum gates

X swaps |0⟩ and |1⟩. H creates the superposition used in our circuit. S and T shift the phase of the |1⟩ amplitude by π/2 and π/4, respectively. CNOT flips the target qubit when the control is 1. The bilingual table below lists all five matrices. The team's Bell circuit uses H and CNOT.

### Preparing the Bell state

We use Qiskit's ordering |q1 q0⟩, with qubit 0 on the right.

1. **Initialization.** Both qubits start at zero, giving |00⟩.
2. **Hadamard.** `h(0)` puts q0 in superposition while q1 stays at zero. The joint state becomes (|00⟩ + |01⟩)/√2.
3. **CNOT.** `cx(0, 1)` uses q0 as the control and q1 as the target. The |00⟩ term stays unchanged because its control is 0. In the |01⟩ term the control is 1, so the target flips and the term becomes |11⟩.
4. **Bell state.** The result is |Φ⁺⟩ = (|00⟩ + |11⟩)/√2. The qubits are entangled. When measured in this basis, each individual result is random and the two results always agree in the ideal simulation.
5. **Measurement.** Each run gives 00 or 11 with probability ½ each. Outcomes 01 and 10 have zero probability. Over 1024 runs, we expect about 512 occurrences of each allowed outcome. Actual counts can vary due to sampling.

### Matrices de las puertas / Gate matrices

Cada par de corchetes interiores representa una fila. Each inner pair of brackets represents one row.

| Puerta / Gate | Matriz / Matrix |
|---|---|
| X | `[[0, 1], [1, 0]]` |
| H | `(1/√2) · [[1, 1], [1, −1]]` |
| S | `[[1, 0], [0, i]]` |
| T | `[[1, 0], [0, exp(iπ/4)]]` |
| CNOT `cx(0, 1)` | `[[1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 0, 0]]` |

Para CNOT, las filas y columnas siguen el orden 00, 01, 10, 11. El control es q0 y el objetivo es q1.
For CNOT, rows and columns follow the order 00, 01, 10, 11. The control is q0 and the target is q1.

### Circuito y resultados / Circuit and results

- [Código del circuito / Circuit source](../cuantica/bell_state.py)
- [Instrucciones de ejecución / Run instructions](../cuantica/README.md)
- [Diagrama del circuito / Circuit diagram](../cuantica/circuito.png)
- [Histograma de mediciones / Measurement histogram](../cuantica/histograma.png)
- [Convención de bits de Qiskit / Qiskit bit ordering](https://quantum.cloud.ibm.com/docs/en/qiskit/bit-ordering)