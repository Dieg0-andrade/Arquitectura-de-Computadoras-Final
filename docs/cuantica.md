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

## Hardware cuántico

El circuito de Bell de `cuantica/bell_state.py` se ejecuta en un simulador (AerSimulator). En un computador cuántico real, cada qubit es un sistema físico que hay que aislar, controlar y medir. Esta sección explica las dos tecnologías más usadas y cómo trabaja una CPU clásica junto a la unidad de procesamiento cuántico (QPU).

### Tiempos de coherencia T₁ y T₂

Un qubit real pierde su estado con el tiempo porque interactúa con el entorno. Esa pérdida se mide con dos tiempos [1]:

- **T₁ (relajación de energía):** tiempo característico en que un qubit preparado en |1⟩ decae a |0⟩ y entrega su energía al entorno. Afecta a las amplitudes α y β.
- **T₂ (desfase):** tiempo característico en que se pierde la fase relativa entre |0⟩ y |1⟩. En la esfera de Bloch, el estado deja de "girar" de forma predecible sobre el ecuador. Se cumple 1/T₂ = 1/(2T₁) + 1/T_φ, donde T_φ es el desfase puro, así que **T₂ nunca supera 2T₁** [1].

Lo que importa en la práctica es la relación entre T₂ y la duración de las puertas: cuantas más puertas entren dentro de T₂, más largo puede ser el circuito antes de que el ruido borre el resultado. Por eso el estado de Bell real no da exactamente 50 % / 50 %: aparecen algunos 01 y 10 por decoherencia y errores de lectura.

### Qubits superconductores (transmones)

- **Qué es el qubit:** un circuito eléctrico superconductor con una unión Josephson, que se comporta como un "átomo artificial". Los dos niveles de energía más bajos son |0⟩ y |1⟩, separados por una frecuencia de unos 3 a 6 GHz (típicamente cerca de 5 GHz) [1].
- **Control por microondas:** una puerta de un qubit es un pulso de microondas a la frecuencia del qubit. La duración y la fase del pulso eligen la rotación en la esfera de Bloch: un pulso más largo gira más (por ejemplo, X es una rotación de π). Los pulsos se generan con electrónica a temperatura ambiente y bajan por cables coaxiales, con atenuadores, hasta el chip [1][4].
- **Por qué hace tanto frío:** a 5 GHz, un fotón tiene muy poca energía. Si el chip estuviera caliente, la agitación térmica excitaría el qubit por sí sola. Por eso el procesador se monta en la etapa más fría de un **refrigerador de dilución**, que usa una mezcla de helio-3 y helio-4 para llegar a unos pocos milikelvin. La literatura indica unos 20 mK como valor típico [1], e IBM informa sistemas por debajo de 15 mK [3]. El superconductor además necesita esas temperaturas para no tener resistencia eléctrica.
- **Coherencia y velocidad:** valores de T₁ y T₂ del orden de decenas a cientos de microsegundos (un ejemplo publicado: T₁ = 85 µs, T₂ con eco = 120 µs) [1]. Las puertas de dos qubits duran decenas de nanosegundos, así que entran muchas puertas dentro de T₂ [2].
- **Ventajas:** puertas muy rápidas y fabricación con técnicas parecidas a las de los chips actuales.
- **Desventajas:** criogenia costosa, mucho cableado por qubit y cada qubit es ligeramente distinto, por lo que hay que calibrarlos uno por uno.

### Iones atrapados

- **Qué es el qubit:** un ion (un átomo con carga eléctrica) suspendido en el vacío por campos eléctricos de radiofrecuencia en una trampa de Paul. Dos niveles de energía internos del ion son |0⟩ y |1⟩ [2].
- **Control:** las puertas de un qubit se hacen con láseres o microondas dirigidos al ion. Las puertas de dos qubits usan el **movimiento compartido** de la cadena de iones como "bus" que los conecta [2].
- **Entorno:** necesita ultra alto vacío y enfriamiento láser del movimiento de los iones. No necesita un refrigerador de dilución.
- **Coherencia y velocidad:** coherencia muy larga, de segundos (se informaron hasta 50 s, y hasta 600 s con técnicas de desacople dinámico) y fidelidades muy altas [2]. A cambio, las puertas son más lentas: unos pocos microsegundos para un qubit y de 10 a 100 µs para dos qubits [2].
- **Ventajas:** todos los iones de una especie son idénticos, la conectividad entre qubits es alta y la coherencia es la más larga.
- **Desventajas:** puertas lentas y dificultad para escalar a cadenas largas de iones.

### Transmones frente a iones atrapados

| Característica | Transmones (superconductores) | Iones atrapados |
|---|---|---|
| Qubit físico | Circuito superconductor con unión Josephson | Niveles internos de un ion |
| Control de las puertas | Pulsos de microondas por coaxial | Láseres o microondas; el movimiento compartido como bus |
| Entorno | Refrigerador de dilución, unos 10–20 mK | Ultra alto vacío y enfriamiento láser |
| Coherencia típica | Decenas a cientos de µs | Segundos (hasta minutos con técnicas especiales) |
| Duración de una puerta de 2 qubits | Decenas de ns | 10–100 µs |
| Punto fuerte | Velocidad y fabricación en chip | Coherencia, fidelidad y qubits idénticos |
| Punto débil | Criogenia, cableado y calibración | Velocidad y escalado |

### Arquitectura híbrida: CPU clásica + QPU

Una QPU no reemplaza a la CPU: funciona como un **coprocesador**, de forma parecida a una GPU. El flujo de nuestro script de Qiskit sería así en un equipo real:

1. **CPU anfitriona (clásica):** Python y Qiskit construyen el circuito (H, CNOT, medición) y lo **transpilan**, es decir, lo traducen a las puertas nativas y a la conexión física de los qubits del procesador.
2. **Electrónica de control (temperatura ambiente):** cada puerta se convierte en pulsos de microondas con la frecuencia, duración y fase calibradas para cada qubit.
3. **Criostato:** los pulsos bajan por cables coaxiales con atenuadores y filtros, etapa por etapa, hasta la QPU, que está a unos milikelvin [4].
4. **QPU:** los qubits evolucionan según las puertas, y al final se miden con otro pulso de microondas que interroga un resonador acoplado a cada qubit.
5. **Vuelta a la CPU:** la señal de lectura sube, se amplifica y se digitaliza en 0 o 1. Esto se repite 1024 veces (*shots*) y la CPU arma el histograma de conteos.

En los algoritmos variacionales, la CPU además ajusta parámetros según los resultados y vuelve a enviar el circuito, en un bucle CPU ↔ QPU.

### Von Neumann frente a la arquitectura cuántica híbrida

| Aspecto | Von Neumann (nuestro simulador de 8 bits) | Arquitectura cuántica híbrida |
|---|---|---|
| Unidad de información | Bit: 0 o 1 | Qubit: α\|0⟩ + β\|1⟩; n qubits abarcan 2ⁿ estados de base |
| Programa | Instrucciones en la misma RAM que los datos | El circuito lo arma y transpila la CPU anfitriona; la QPU no guarda el programa |
| Ejecución | Ciclo Fetch → Decode → Execute → Store, controlado por la micro-palabra | Secuencia de pulsos de microondas aplicada por la electrónica de control |
| Operaciones | ALU: ADD, SUB, CMP… (la mayoría irreversibles) | Puertas unitarias reversibles: X, H, S, T, CNOT |
| Memoria | Registros, caché L1/L2, RAM y memoria virtual | No hay RAM cuántica: el estado vive en los qubits durante el tiempo de coherencia |
| Lectura | Se puede leer un registro sin cambiarlo | Medir colapsa el estado; hay que repetir el circuito muchas veces (*shots*) |
| Resultado | Determinista | Probabilístico: histograma de conteos |
| Errores | Muy raros | Decoherencia (T₁, T₂) y errores de puerta y de lectura |
| Entorno físico | Temperatura ambiente | QPU a milikelvin (transmones) o en ultra alto vacío (iones) |
| Interconexión | Buses de datos, direcciones y control con buffers tri-estado | CPU ↔ electrónica de control ↔ cables coaxiales ↔ QPU |

### Fuentes

1. P. Krantz *et al.*, "A Quantum Engineer's Guide to Superconducting Qubits", *Applied Physics Reviews* 6, 021318 (2019). https://arxiv.org/abs/1904.06560
2. C. D. Bruzewicz, J. Chiaverini, R. McConnell y J. M. Sage, "Trapped-Ion Quantum Computing: Progress and Challenges", *Applied Physics Reviews* 6, 021314 (2019). https://arxiv.org/abs/1904.04178
3. IBM, "180x colder than deep space: IBM links its first modular quantum cryogenic systems" (2026). https://www.ibm.com/think/podcasts/the-coherence-times/ibm-quantum-computers-superconducting-quantum-computing
4. Y. Y. Gao, M. A. Rol, S. Touzard y C. Wang, "Practical Guide for Building Superconducting Quantum Devices", *PRX Quantum* 2, 040202 (2021). https://arxiv.org/abs/2106.06173

## Quantum hardware

The Bell circuit in `cuantica/bell_state.py` runs on a simulator (AerSimulator). In a real quantum computer, each qubit is a physical system that has to be isolated, controlled and measured. This section explains the two most widely used technologies and how a classical CPU works together with the quantum processing unit (QPU).

### Coherence times T₁ and T₂

A real qubit loses its state over time because it interacts with its environment. Two times measure this loss [1]:

- **T₁ (energy relaxation):** the characteristic time for a qubit prepared in |1⟩ to decay to |0⟩ by giving its energy to the environment. It affects the amplitudes α and β.
- **T₂ (dephasing):** the characteristic time for the relative phase between |0⟩ and |1⟩ to be lost. On the Bloch sphere, the state stops rotating predictably around the equator. It satisfies 1/T₂ = 1/(2T₁) + 1/T_φ, where T_φ is pure dephasing, so **T₂ can never exceed 2T₁** [1].

What matters in practice is the ratio between T₂ and the gate duration: the more gates fit inside T₂, the longer a circuit can run before noise erases the result. That is why a real Bell state does not give exactly 50 % / 50 %: a few 01 and 10 outcomes appear because of decoherence and readout errors.

### Superconducting qubits (transmons)

- **The qubit:** a superconducting electrical circuit with a Josephson junction that behaves like an "artificial atom". Its two lowest energy levels are |0⟩ and |1⟩, separated by a frequency of about 3 to 6 GHz (typically around 5 GHz) [1].
- **Microwave control:** a single-qubit gate is a microwave pulse at the qubit frequency. The pulse duration and phase select the rotation on the Bloch sphere: a longer pulse rotates further (for example, X is a π rotation). Pulses are generated by room-temperature electronics and travel down attenuated coaxial cables to the chip [1][4].
- **Why it must be so cold:** at 5 GHz a photon carries very little energy. If the chip were warm, thermal agitation alone would excite the qubit. The processor is therefore mounted on the coldest stage of a **dilution refrigerator**, which uses a helium-3/helium-4 mixture to reach a few millikelvin. The literature cites about 20 mK as a typical value [1], and IBM reports systems below 15 mK [3]. The superconductor also needs these temperatures to have zero electrical resistance.
- **Coherence and speed:** T₁ and T₂ of tens to hundreds of microseconds (one published example: T₁ = 85 µs, echo T₂ = 120 µs) [1]. Two-qubit gates take tens of nanoseconds, so many gates fit inside T₂ [2].
- **Strengths:** very fast gates and fabrication with techniques similar to today's chips.
- **Weaknesses:** expensive cryogenics, a lot of wiring per qubit, and each qubit is slightly different, so they must be calibrated one by one.

### Trapped ions

- **The qubit:** an ion (an electrically charged atom) held in vacuum by radio-frequency electric fields in a Paul trap. Two internal energy levels of the ion are |0⟩ and |1⟩ [2].
- **Control:** single-qubit gates use lasers or microwaves aimed at the ion. Two-qubit gates use the **shared motion** of the ion chain as a "bus" that connects them [2].
- **Environment:** it needs ultra-high vacuum and laser cooling of the ions' motion. It does not need a dilution refrigerator.
- **Coherence and speed:** very long coherence, in seconds (up to 50 s reported, and up to 600 s with dynamical decoupling) and very high fidelities [2]. In exchange, gates are slower: a few microseconds for one qubit and 10 to 100 µs for two qubits [2].
- **Strengths:** all ions of a species are identical, qubit connectivity is high and coherence is the longest.
- **Weaknesses:** slow gates and difficulty scaling to long ion chains.

### Transmons versus trapped ions

| Feature | Transmons (superconducting) | Trapped ions |
|---|---|---|
| Physical qubit | Superconducting circuit with a Josephson junction | Internal levels of an ion |
| Gate control | Microwave pulses over coaxial cables | Lasers or microwaves; shared motion as a bus |
| Environment | Dilution refrigerator, about 10–20 mK | Ultra-high vacuum and laser cooling |
| Typical coherence | Tens to hundreds of µs | Seconds (up to minutes with special techniques) |
| Two-qubit gate time | Tens of ns | 10–100 µs |
| Strength | Speed and on-chip fabrication | Coherence, fidelity and identical qubits |
| Weakness | Cryogenics, wiring and calibration | Speed and scaling |

### Hybrid architecture: classical CPU + QPU

A QPU does not replace the CPU: it works as a **coprocessor**, much like a GPU. On real hardware, our Qiskit script would follow this flow:

1. **Classical host CPU:** Python and Qiskit build the circuit (H, CNOT, measurement) and **transpile** it, translating it into the processor's native gates and physical qubit layout.
2. **Control electronics (room temperature):** each gate becomes microwave pulses with the frequency, duration and phase calibrated for each qubit.
3. **Cryostat:** the pulses travel down coaxial cables with attenuators and filters, stage by stage, to the QPU at a few millikelvin [4].
4. **QPU:** the qubits evolve under the gates and are finally measured with another microwave pulse that probes a resonator coupled to each qubit.
5. **Back to the CPU:** the readout signal goes up, is amplified and digitized into 0 or 1. This is repeated 1024 times (shots) and the CPU builds the histogram of counts.

In variational algorithms, the CPU also adjusts parameters based on the results and sends the circuit again, in a CPU ↔ QPU loop.

### Von Neumann versus the hybrid quantum architecture

| Aspect | Von Neumann (our 8-bit simulator) | Hybrid quantum architecture |
|---|---|---|
| Unit of information | Bit: 0 or 1 | Qubit: α\|0⟩ + β\|1⟩; n qubits span 2ⁿ basis states |
| Program | Instructions in the same RAM as the data | The host CPU builds and transpiles the circuit; the QPU does not store the program |
| Execution | Fetch → Decode → Execute → Store cycle, driven by the control word | Sequence of microwave pulses applied by the control electronics |
| Operations | ALU: ADD, SUB, CMP… (mostly irreversible) | Reversible unitary gates: X, H, S, T, CNOT |
| Memory | Registers, L1/L2 cache, RAM and virtual memory | No quantum RAM: the state lives in the qubits during the coherence time |
| Reading | A register can be read without changing it | Measurement collapses the state; the circuit must be repeated many times (shots) |
| Result | Deterministic | Probabilistic: histogram of counts |
| Errors | Very rare | Decoherence (T₁, T₂), gate and readout errors |
| Physical environment | Room temperature | QPU at millikelvin (transmons) or in ultra-high vacuum (ions) |
| Interconnect | Data, address and control buses with tri-state buffers | CPU ↔ control electronics ↔ coaxial cables ↔ QPU |

### Sources

The numbered references [1]–[4] are listed in the Spanish section above (Fuentes).
