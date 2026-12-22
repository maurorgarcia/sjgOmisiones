/**
 * Cada registro lleva el contrato de la persona según la base de personal.
 * El del formulario solo se usa si la persona no lo tiene (ingreso manual).
 */
export function contratoDe(persona: { contrato?: string | null }, delFormulario: string) {
  return persona.contrato && persona.contrato !== "S/C" ? persona.contrato : delFormulario;
}
