'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { generateR2PublicUrl } from '@/lib/r2-utils';

interface Auto {
	id: string;
	marca: string;
	modelo: string;
	año: number;
	precio: number;
	descripcion: string;
	kilometraje: number;
	cilindrada: number;
	deuda: string;
	color: string;
	estado: string;
	version: string;
	fotos: string[];
	createdAt: string;
	moneda: string;
	stock: number;
}

export default function EditAutoPage() {
	const router = useRouter();
	const params = useParams();
	const autoId = params?.id as string;

	const [auto, setAuto] = useState<Auto | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState('');
	const [success, setSuccess] = useState('');

	const [formData, setFormData] = useState({
		marca: '',
		modelo: '',
		año: new Date().getFullYear(),
		precio: 0,
		descripcion: '',
		kilometraje: 0,
		cilindrada: 0,
		deuda: 'sin deuda',
		color: '',
		estado: 'nuevo',
		version: '',
		moneda: 'USD',
		stock: 1,
	});

	useEffect(() => {
		if (autoId) {
			fetchAuto();
		}
	}, [autoId]);

	const fetchAuto = async () => {
		try {
			setIsLoading(true);
			const response = await fetch(`/api/autos/list`);
			const data = (await response.json()) as any;

			if (response.ok && data.autos) {
				const foundAuto = data.autos.find((a: Auto) => a.id === autoId);
				if (foundAuto) {
					setAuto(foundAuto);
					setFormData({
						marca: foundAuto.marca,
						modelo: foundAuto.modelo,
						año: foundAuto.año,
						precio: foundAuto.precio,
						descripcion: foundAuto.descripcion,
						kilometraje: foundAuto.kilometraje,
						cilindrada: foundAuto.cilindrada || 0,
						deuda: foundAuto.deuda || 'sin deuda',
						color: foundAuto.color || '',
						estado: foundAuto.estado || 'nuevo',
						version: foundAuto.version || '',
						moneda: foundAuto.moneda || 'USD',
						stock: foundAuto.stock || 1,
					});
				} else {
					setError('Auto no encontrado');
				}
			} else {
				setError('Error al cargar el auto');
			}
		} catch (err) {
			setError(`Error: ${err}`);
		} finally {
			setIsLoading(false);
		}
	};

	const handleInputChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
	) => {
		const { name, value, type } = e.target as any;
		setFormData(prev => ({
			...prev,
			[name]: name === 'deuda' && type === 'checkbox'
				? (e.target as HTMLInputElement).checked ? 'con deuda' : 'sin deuda'
				: type === 'checkbox' 
				? (e.target as HTMLInputElement).checked
				: name === 'año' || name === 'precio' || name === 'kilometraje' || name === 'cilindrada' || name === 'stock'
				? Number(value)
				: value,
		}));
	};

	const handleSave = async () => {
		if (!auto) return;

		try {
			setIsSaving(true);
			setError('');
			setSuccess('');

			const response = await fetch(`/api/autos/${auto.id}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(formData),
			});

			if (response.ok) {
				setSuccess('Auto actualizado exitosamente');
				setTimeout(() => router.push('/stock'), 1500);
			} else {
				const errorData = (await response.json()) as any;
				setError(errorData.error || 'Error al actualizar el auto');
			}
		} catch (err) {
			setError(`Error: ${err}`);
		} finally {
			setIsSaving(false);
		}
	};

	const handleDelete = async () => {
		if (!auto) return;
		if (!confirm('¿Estás seguro de que quieres eliminar este auto? Esta acción no se puede deshacer.')) {
			return;
		}

		try {
			setIsDeleting(true);
			setError('');

			const response = await fetch(`/api/autos/delete/${auto.id}`, {
				method: 'DELETE',
			});

			if (response.ok) {
				setSuccess('Auto eliminado exitosamente');
				setTimeout(() => router.push('/stock'), 1500);
			} else {
				const errorData = (await response.json()) as any;
				setError(errorData.error || 'Error al eliminar el auto');
			}
		} catch (err) {
			setError(`Error: ${err}`);
		} finally {
			setIsDeleting(false);
		}
	};

	if (isLoading) {
		return (
			<>
				<header className="w-full bg-white shadow-sm border-b">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
						<h1 className="text-3xl font-bold text-gray-900">
							Perez Automotora - Administración
						</h1>
						<Link href="/stock" className="px-6 py-2 bg-black hover:bg-gray-900 text-white font-semibold rounded-lg transition-colors flex items-center gap-2">
							<span>⬅️</span> Volver
						</Link>
					</div>
				</header>
				<main className="min-h-screen bg-gray-50 py-16">
					<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
						<div className="text-center py-16">
							<p className="text-gray-600">Cargando auto...</p>
						</div>
					</div>
				</main>
			</>
		);
	}

	if (!auto) {
		return (
			<>
				<header className="w-full bg-white shadow-sm border-b">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
						<h1 className="text-3xl font-bold text-gray-900">
							Perez Automotora - Administración
						</h1>
						<Link href="/stock" className="px-6 py-2 bg-black hover:bg-gray-900 text-white font-semibold rounded-lg transition-colors flex items-center gap-2">
							<span>⬅️</span> Volver
						</Link>
					</div>
				</header>
				<main className="min-h-screen bg-gray-50 py-16">
					<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
						<div className="bg-red-50 border border-red-300 text-red-700 rounded-lg p-6 text-center">
							<p className="mb-4">Auto no encontrado</p>
							<Link href="/stock" className="text-red-600 hover:text-red-700 font-semibold">
								Volver al stock
							</Link>
						</div>
					</div>
				</main>
			</>
		);
	}

	return (
		<>
			<header className="w-full bg-white shadow-sm border-b">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
					<h1 className="text-3xl font-bold text-gray-900">
						Editar: {auto.marca} {auto.modelo}
					</h1>
					
				</div>
			</header>

			<main className="min-h-screen bg-gray-50 py-16">
				<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
					{error && (
						<div className="mb-6 p-4 bg-red-50 border border-red-300 text-red-700 rounded-lg">
							{error}
						</div>
					)}

					{success && (
						<div className="mb-6 p-4 bg-green-50 border border-green-300 text-green-700 rounded-lg">
							{success}
						</div>
					)}

					<div className="bg-white rounded-lg shadow-md p-8">
						{/* Información del auto */}
						<div className="mb-8">
							<h2 className="text-2xl font-bold text-gray-900 mb-6">Información del Auto</h2>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								{/* Marca */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Marca
									</label>
									<input
										type="text"
										name="marca"
										value={formData.marca}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="Ej: Ford, Toyota, etc"
									/>
								</div>

								{/* Modelo */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Modelo
									</label>
									<input
										type="text"
										name="modelo"
										value={formData.modelo}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="Ej: Focus, Corolla, etc"
									/>
								</div>

								{/* Año */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Año
									</label>
									<input
										type="number"
										name="año"
										value={formData.año}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="2024"
										min="1900"
										max={new Date().getFullYear() + 1}
									/>
								</div>

								{/* Kilometraje */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Kilometraje
									</label>
									<input
										type="number"
										name="kilometraje"
										value={formData.kilometraje}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="0"
										min="0"
									/>
								</div>

								{/* Precio */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Precio ($)
									</label>
									<input
										type="number"
										name="precio"
										value={formData.precio}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="0"
										min="0"
									/>
								</div>

								{/* Cilindrada */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Cilindrada (cc)
									</label>
									<input
										type="number"
										name="cilindrada"
										value={formData.cilindrada}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="0"
										min="0"
									/>
								</div>

								{/* Color */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Color
									</label>
									<input
										type="text"
										name="color"
										value={formData.color}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="Ej: Blanco, Negro, Rojo, etc"
									/>
								</div>

								{/* Estado */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Estado
									</label>
									<select
										name="estado"
										value={formData.estado}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
									>
										<option value="nuevo">Nuevo</option>
										<option value="usado">Usado</option>
										<option value="seminuevo">Seminuevo</option>
									</select>
								</div>

								{/* Version */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Versión
									</label>
									<input
										type="text"
										name="version"
										value={formData.version}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="Ej: GLE, XLS, etc"
									/>
								</div>

								{/* Deuda */}
								<div className="flex items-end">
									<label className="flex items-center gap-3 cursor-pointer">
										<input
											type="checkbox"
											name="deuda"
											checked={formData.deuda === 'con deuda'}
											onChange={handleInputChange}
											className="w-4 h-4 border border-gray-300 rounded focus:outline-none"
										/>
										<span className="text-sm font-medium text-gray-700">
											Tiene Deuda
										</span>
									</label>
								</div>

								{/* Moneda */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Moneda
									</label>
									<select
										name="moneda"
										value={formData.moneda}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
									>
										<option value="USD">USD</option>
										<option value="ARS">ARS</option>
										<option value="UYU">UYU</option>
									</select>
								</div>

								{/* Stock */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Stock (Unidades)
									</label>
									<input
										type="number"
										name="stock"
										value={formData.stock}
										onChange={handleInputChange}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										placeholder="1"
										min="0"
									/>
								</div>
							</div>

							{/* Descripción */}
							<div className="mt-6">
								<label className="block text-sm font-medium text-gray-700 mb-2">
									Descripción
								</label>
								<textarea
									name="descripcion"
									value={formData.descripcion}
									onChange={handleInputChange}
									rows={5}
									className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
									placeholder="Describe los detalles del auto..."
								/>
							</div>
						</div>

						{/* Fotos */}
						{auto.fotos && auto.fotos.length > 0 && (
							<div className="mb-8">
								<h2 className="text-2xl font-bold text-gray-900 mb-6">
									Fotos ({auto.fotos.length})
								</h2>
								<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
									{auto.fotos.map((foto, idx) => (
										<div
											key={idx}
											className="bg-gray-100 rounded-lg overflow-hidden aspect-video flex items-center justify-center relative"
										>
											<Image
												src={generateR2PublicUrl(foto)}
												alt={`Foto ${idx + 1}`}
												fill
												className="object-cover"
												unoptimized
												onError={(e) => {
													const img = e.target as HTMLImageElement;
													img.style.display = 'none';
													const parent = img.parentElement;
													if (parent) {
														parent.innerHTML = '<p class="text-gray-500 text-xs text-center px-2">Error al cargar imagen</p>';
													}
												}}
											/>
										</div>
									))}
								</div>
								<p className="text-sm text-gray-600 mt-4">
									Para cambiar las fotos, tendrás que subir un nuevo auto con las imágenes actualizado y eliminar este.
								</p>
							</div>
						)}

						{/* Acciones */}
						<div className="flex gap-4 pt-6 border-t border-gray-200">
							<button
								onClick={handleSave}
								disabled={isSaving}
								className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors"
							>
								{isSaving ? 'Guardando...' : 'Guardar Cambios'}
							</button>
							<button
								onClick={handleDelete}
								disabled={isDeleting}
								className="px-6 py-3 bg-red-500 hover:bg-red-600 disabled:bg-red-400 text-white font-semibold rounded-lg transition-colors"
							>
								{isDeleting ? 'Eliminando...' : 'Eliminar Auto'}
							</button>
							<Link
								href="/stock"
								className="px-6 py-3 bg-gray-300 hover:bg-gray-400 text-gray-900 font-semibold rounded-lg transition-colors inline-flex items-center"
							>
								Cancelar
							</Link>
						</div>
					</div>
				</div>
			</main>
		</>
	);
}
