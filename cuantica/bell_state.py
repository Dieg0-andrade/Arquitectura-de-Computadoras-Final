"""Prepare and simulate a two-qubit Bell state with Qiskit Aer.

Run from the repository root:
    python cuantica/bell_state.py

The script writes circuito.png and histograma.png next to this file.
"""

from pathlib import Path

import matplotlib

# Use a non-interactive backend so the script also works in terminals and CI.
matplotlib.use("Agg")

import matplotlib.pyplot as plt
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator
from qiskit.visualization import plot_histogram


OUTPUT_DIR = Path(__file__).resolve().parent
SHOTS = 1024
SIMULATOR_SEED = 20261204
OUTCOMES = ("00", "01", "10", "11")


def build_bell_circuit() -> QuantumCircuit:
    """Build |Phi+> = (|00> + |11>) / sqrt(2) and measure both qubits."""
    circuit = QuantumCircuit(2, 2, name="Estado de Bell")

    # Put qubit 0 into an equal superposition.
    circuit.h(0)

    # Correlate qubit 1 with qubit 0, creating the Bell state |Phi+>.
    circuit.cx(0, 1)

    # Separate state preparation from measurement in the circuit diagram.
    circuit.barrier()

    # Map each qubit to its corresponding classical bit.
    circuit.measure([0, 1], [0, 1])
    return circuit


def save_circuit_image(circuit: QuantumCircuit) -> Path:
    """Render the quantum circuit and save it as circuito.png."""
    output_path = OUTPUT_DIR / "circuito.png"
    figure = circuit.draw(output="mpl")
    figure.savefig(output_path, dpi=180, bbox_inches="tight")
    plt.close(figure)
    return output_path


def save_histogram_image(counts: dict[str, int]) -> Path:
    """Render all four two-bit outcomes, including zero-count outcomes."""
    output_path = OUTPUT_DIR / "histograma.png"
    figure = plot_histogram(
        counts,
        title=f"Estado de Bell — {SHOTS} mediciones",
        figsize=(8, 5),
        sort="asc",
        bar_labels=True,
    )
    figure.savefig(output_path, dpi=180, bbox_inches="tight")
    plt.close(figure)
    return output_path


def run_simulation() -> dict[str, int]:
    """Execute the circuit on AerSimulator and return all four outcome counts."""
    circuit = build_bell_circuit()
    simulator = AerSimulator()
    compiled_circuit = transpile(circuit, simulator)

    result = simulator.run(
        compiled_circuit,
        shots=SHOTS,
        seed_simulator=SIMULATOR_SEED,
    ).result()

    measured_counts = result.get_counts(compiled_circuit)

    # Include zeroes explicitly so the console and histogram show that 01/10
    # never occur for this ideal Bell-state circuit.
    counts = {
        outcome: int(measured_counts.get(outcome, 0))
        for outcome in OUTCOMES
    }

    if sum(counts.values()) != SHOTS:
        raise RuntimeError(
            f"Se esperaban {SHOTS} mediciones, pero se obtuvieron "
            f"{sum(counts.values())}."
        )

    if counts["01"] != 0 or counts["10"] != 0:
        raise RuntimeError(
            "El circuito produjo 01 o 10; se esperaba únicamente 00 y 11."
        )

    if counts["00"] == 0 or counts["11"] == 0:
        raise RuntimeError(
            "No aparecieron ambos resultados esperados (00 y 11)."
        )

    return counts


def main() -> None:
    """Run the Bell experiment, print results and generate both PNG files."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    circuit = build_bell_circuit()
    counts = run_simulation()

    circuit_image = save_circuit_image(circuit)
    histogram_image = save_histogram_image(counts)

    print("ESTADO DE BELL — SIMULACIÓN CON QISKIT AER")
    print(f"Mediciones (shots): {SHOTS}")
    print("\nConteos:")
    for outcome in OUTCOMES:
        percentage = counts[outcome] / SHOTS * 100
        print(f"  {outcome}: {counts[outcome]:4d} ({percentage:5.2f} %)")

    print("\nValidación:")
    print("  [OK] Solo aparecen los resultados 00 y 11.")
    print("  [OK] Los resultados 01 y 10 tienen cero mediciones.")
    print("  [OK] Se completaron las 1024 mediciones.")

    print("\nArchivos generados:")
    print(f"  - {circuit_image}")
    print(f"  - {histogram_image}")


if __name__ == "__main__":
    main()
