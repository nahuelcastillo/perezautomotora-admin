import { NextRequest, NextResponse } from 'next/server';
import { getCloudflareBindings } from '@/lib/cloudflare-bindings';

export const runtime = 'nodejs';

export async function PUT(
	request: NextRequest,
	context: { params: Promise<{ autoId: string }> }
) {
	try {
		const { autoId } = await context.params;
		const { db } = await getCloudflareBindings();

		if (!db) {
			return NextResponse.json(
				{ error: 'Base de datos no configurada' },
				{ status: 500 }
			);
		}

		const body = (await request.json()) as any;

		const { marca, modelo, año, precio, descripcion, kilometraje, cilindrada, deuda, color, estado, version, moneda, stock } = body;

		if (!marca || !modelo || !año || !precio) {
			return NextResponse.json(
				{ error: 'Faltan datos requeridos (marca, modelo, año, precio)' },
				{ status: 400 }
			);
		}

		const stmt = db.prepare(`
			UPDATE autos 
			SET marca = ?, modelo = ?, año = ?, precio = ?, descripcion = ?, kilometraje = ?, cilindrada = ?, deuda = ?, color = ?, estado = ?, version = ?, moneda = ?, stock = ?
			WHERE id = ?
		`);

		const boundStmt = stmt.bind(
			String(marca),
			String(modelo),
			Number(año),
			Number(precio),
			String(descripcion || ''),
			Number(kilometraje || 0),
			Number(cilindrada || 0),
			String(deuda) === 'true' || deuda === true ? 'con deuda' : 'sin deuda',
			String(color || ''),
			String(estado || 'nuevo'),
			String(version || ''),
			String(moneda || 'USD'),
			Number(stock || 1),
			autoId
		);

		const result = await boundStmt.run();

		if (!result.success) {
			return NextResponse.json(
				{ error: 'No se pudo actualizar el auto' },
				{ status: 404 }
			);
		}

		return NextResponse.json(
			{ message: 'Auto actualizado exitosamente' },
			{ status: 200 }
		);
	} catch (error) {
		console.error('Error en PUT /api/autos/[autoId]:', error);
		return NextResponse.json(
			{ error: `Error al actualizar auto: ${error}` },
			{ status: 500 }
		);
	}
}
