'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { generateR2PublicUrl } from '@/lib/r2-utils';

interface Auto {
	id: string;
	marca: string;
	modelo: string;
	año: number;
	precio: number;
	moneda: string;
	descripcion: string;
	kilometraje: number;
	cilindrada: number;
	deuda: string;
	stock: number;
	color: string;
	estado: string;
	version: string;
	fotos: string[];
	createdAt: string;
}

interface ListResponse {
	autos: Auto[];
}

export default function StockPage() {
	const [autos, setAutos] = useState<Auto[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState('');
	const [selectedAuto, setSelectedAuto] = useState<Auto | null>(null);
	const [searchTerm, setSearchTerm] = useState('');
	const [filterEstado, setFilterEstado] = useState<string>('');
	const [filterPrecioMin, setFilterPrecioMin] = useState<string>('');
	const [filterPrecioMax, setFilterPrecioMax] = useState<string>('');
	const [filterAñoMin, setFilterAñoMin] = useState<string>('');
	const [filterAñoMax, setFilterAñoMax] = useState<string>('');

	useEffect(() => {
		fetchAutos();
	}, []);

	const fetchAutos = async () => {
		try {
			setIsLoading(true);
			const response = await fetch('/api/autos/list');
			const data = (await response.json()) as ListResponse;

			if (response.ok) {
				setAutos(data.autos || []);
			} else {
				setError('No se pudieron cargar los autos');
			}
		} catch (err) {
			setError(`Error: ${err}`);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredAutos = useMemo(() => {
		return autos.filter(auto => {
			const matchesSearch = 
				auto.marca.toLowerCase().includes(searchTerm.toLowerCase()) ||
				auto.modelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
				auto.version.toLowerCase().includes(searchTerm.toLowerCase()) ||
				auto.color.toLowerCase().includes(searchTerm.toLowerCase());

			const matchesEstado = !filterEstado || auto.estado === filterEstado;

			const matchesPrecio = 
				(!filterPrecioMin || auto.precio >= Number(filterPrecioMin)) &&
				(!filterPrecioMax || auto.precio <= Number(filterPrecioMax));

			const matchesAño = 
				(!filterAñoMin || auto.año >= Number(filterAñoMin)) &&
				(!filterAñoMax || auto.año <= Number(filterAñoMax));

			return matchesSearch && matchesEstado && matchesPrecio && matchesAño;
		});
	}, [autos, searchTerm, filterEstado, filterPrecioMin, filterPrecioMax, filterAñoMin, filterAñoMax]);

	

	return (
		<>
			<header className="w-full bg-white shadow-sm border-b">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
					<h1 className="text-3xl font-bold text-gray-900">
						Perez Automotora - Administración
					</h1>
					<div className="flex gap-3">
						<Link href="/" className="px-6 py-2 bg-black hover:bg-gray-900 text-white font-semibold rounded-lg transition-colors flex items-center gap-2">
							<span>⬅️</span> Inicio
						</Link>
						<Link href="/upload" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors flex items-center gap-2">
							<span>📤</span> Subir Auto
						</Link>
					</div>
				</div>
			</header>

			<main className="min-h-screen bg-gray-50 py-8">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					{error && (
						<div className="mb-6 p-4 bg-red-50 border border-red-300 text-red-700 rounded-lg">
							{error}
						</div>
					)}

					<div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
						{/* Panel de Búsqueda y Filtros */}
						<div className="lg:col-span-1">
							<div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
								<h2 className="text-lg font-bold text-gray-900 mb-6">Filtros</h2>

								{/* Buscador */}
								<div className="mb-6">
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Buscar
									</label>
									<input
										type="text"
										placeholder="Marca, modelo, versión..."
										value={searchTerm}
										onChange={(e) => setSearchTerm(e.target.value)}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
									/>
								</div>

								{/* Filtro Estado */}
								<div className="mb-6">
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Estado
									</label>
									<select
										value={filterEstado}
										onChange={(e) => setFilterEstado(e.target.value)}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
									>
										<option value="">Todos</option>
										<option value="nuevo">Nuevo</option>
										<option value="semi-nuevo">Semi Nuevo</option>
										<option value="usado">Usado</option>
									</select>
								</div>

								{/* Filtro Precio */}
								<div className="mb-6">
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Precio ($)
									</label>
									<div className="flex gap-2 items-center">
										<input
											type="number"
											placeholder="Mín"
											value={filterPrecioMin}
											onChange={(e) => setFilterPrecioMin(e.target.value)}
											className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										/>
										<span className="text-gray-400 text-sm flex-shrink-0">-</span>
										<input
											type="number"
											placeholder="Máx"
											value={filterPrecioMax}
											onChange={(e) => setFilterPrecioMax(e.target.value)}
											className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										/>
									</div>
								</div>

								{/* Filtro Año */}
								<div className="mb-6">
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Año
									</label>
									<div className="flex gap-2 items-center">
										<input
											type="number"
											placeholder="Mín"
											value={filterAñoMin}
											onChange={(e) => setFilterAñoMin(e.target.value)}
											className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										/>
										<span className="text-gray-400 text-sm flex-shrink-0">-</span>
										<input
											type="number"
											placeholder="Máx"
											value={filterAñoMax}
											onChange={(e) => setFilterAñoMax(e.target.value)}
											className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
										/>
									</div>
								</div>

								{/* Botón Limpiar Filtros */}
								<button
									onClick={() => {
										setSearchTerm('');
										setFilterEstado('');
										setFilterPrecioMin('');
										setFilterPrecioMax('');
										setFilterAñoMin('');
										setFilterAñoMax('');
									}}
									className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold rounded-lg transition-colors"
								>
									Limpiar Filtros
								</button>

								{/* Contador de Resultados */}
								<div className="mt-6 p-4 bg-blue-50 rounded-lg">
									<p className="text-sm text-gray-700">
										<span className="font-bold text-blue-600">{filteredAutos.length}</span> de <span className="font-bold text-gray-900">{autos.length}</span> autos encontrados
									</p>
								</div>
							</div>
						</div>

						{/* Grid de Autos */}
						<div className="lg:col-span-3">
							{isLoading ? (
								<div className="text-center py-16">
									<p className="text-gray-600">Cargando autos...</p>
								</div>
							) : filteredAutos.length === 0 ? (
								<div className="text-center py-16 bg-white rounded-lg shadow-md">
									<p className="text-gray-600 mb-4">
										{searchTerm || filterEstado || filterPrecioMin || filterPrecioMax
											? 'No hay autos que coincidan con los filtros'
											: 'No hay autos en el stock'}
									</p>
									<Link href="/upload" className="text-blue-500 hover:text-blue-700">
										{autos.length === 0 ? 'Subir el primer auto' : 'Ajusta los filtros'}
									</Link>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{filteredAutos.map(auto => (
										<div
											key={auto.id}
											onClick={() => setSelectedAuto(auto)}
											className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all cursor-pointer border-2 border-transparent hover:border-blue-500"
										>
											{/* Imagen del Auto */}
											{auto.fotos && auto.fotos.length > 0 ? (
												<div className="relative h-48 bg-gray-100">
													<Image
														src={generateR2PublicUrl(auto.fotos[0])}
														alt={`${auto.marca} ${auto.modelo}`}
														fill
														className="object-cover"
														unoptimized
														onError={(e) => {
															const img = e.target as HTMLImageElement;
															img.style.display = 'none';
														}}
													/>
												</div>
											) : (
												<div className="h-48 bg-gray-200 flex items-center justify-center">
													<p className="text-gray-500">Sin foto</p>
												</div>
											)}

											{/* Info del Auto */}
											<div className="p-4">
												<h3 className="text-lg font-bold text-gray-900 mb-1">
													{auto.marca} {auto.modelo}
												</h3>
												<p className="text-sm text-gray-600 mb-3">
													{auto.año} • {auto.kilometraje.toLocaleString()} km
												</p>

												{/* Badge Estado */}
												<div className="flex gap-2 mb-3">
													<span className={`text-xs font-semibold px-3 py-1 rounded-full ${
														auto.estado === 'nuevo' ? 'bg-green-100 text-green-800' :
														auto.estado === 'usado' ? 'bg-orange-100 text-orange-800' :
														'bg-blue-100 text-blue-800'
													}`}>
														{auto.estado}
													</span>
													{auto.deuda === 'con deuda' && (
														<span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-100 text-red-800">
															Con Deuda
														</span>
													)}
												</div>

												{/* Precio */}
												<p className="text-2xl font-bold text-blue-600 mb-4">
													${auto.precio.toLocaleString()} {auto.moneda}
												</p>

												{/* Botón Detalles */}
												<button
													onClick={(e) => {
														e.stopPropagation();
														setSelectedAuto(auto);
													}}
													className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
												>
													Ver Detalles
												</button>
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					</div>
				</div>
			</main>

			{/* Modal de Detalles */}
			{selectedAuto && (
				<div
					className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50"
					onClick={() => setSelectedAuto(null)}
				>
					<div
						className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
						onClick={(e) => e.stopPropagation()}
					>
						{/* Header Modal */}
						<div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
							<h2 className="text-3xl font-bold text-gray-900">
								{selectedAuto.marca} {selectedAuto.modelo}
							</h2>
							<button
								onClick={() => setSelectedAuto(null)}
								className="text-gray-500 hover:text-gray-700 text-2xl"
							>
								✕
							</button>
						</div>

						{/* Contenido Modal */}
						<div className="p-8">
							{/* Fotos */}
							{selectedAuto.fotos && selectedAuto.fotos.length > 0 && (
								<div className="mb-8">
									<p className="text-sm text-gray-600 mb-4 font-semibold">
										Galería de Fotos ({selectedAuto.fotos.length})
									</p>
									<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
										{selectedAuto.fotos.map((foto, idx) => (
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
								</div>
							)}

							{/* Información General */}
							<div className="mb-8">
								<h3 className="text-2xl font-bold text-gray-900 mb-6">Información del Auto</h3>
								<div className="grid grid-cols-2 md:grid-cols-3 gap-6">
									<div className="border-l-4 border-blue-500 pl-4">
										<p className="text-sm text-gray-600">Año</p>
										<p className="text-lg font-semibold text-gray-900">{selectedAuto.año}</p>
									</div>
									<div className="border-l-4 border-blue-500 pl-4">
										<p className="text-sm text-gray-600">Kilometraje</p>
										<p className="text-lg font-semibold text-gray-900">{selectedAuto.kilometraje.toLocaleString()} km</p>
									</div>
									<div className="border-l-4 border-blue-500 pl-4">
										<p className="text-sm text-gray-600">Precio</p>
										<p className="text-lg font-semibold text-blue-600">${selectedAuto.precio.toLocaleString()} {selectedAuto.moneda}</p>
									</div>
									<div className="border-l-4 border-blue-500 pl-4">
										<p className="text-sm text-gray-600">Color</p>
										<p className="text-lg font-semibold text-gray-900 capitalize">{selectedAuto.color || '-'}</p>
									</div>
									<div className="border-l-4 border-blue-500 pl-4">
										<p className="text-sm text-gray-600">Cilindrada</p>
										<p className="text-lg font-semibold text-gray-900">{selectedAuto.cilindrada || '-'} cc</p>
									</div>
									<div className="border-l-4 border-blue-500 pl-4">
										<p className="text-sm text-gray-600">Estado</p>
										<p className="text-lg font-semibold text-gray-900 capitalize">{selectedAuto.estado || '-'}</p>
									</div>
									<div className="border-l-4 border-blue-500 pl-4">
										<p className="text-sm text-gray-600">Versión</p>
										<p className="text-lg font-semibold text-gray-900">{selectedAuto.version || '-'}</p>
									</div>
									<div className="border-l-4 border-blue-500 pl-4">
										<p className="text-sm text-gray-600">Deuda</p>
										<p className="text-lg font-semibold text-gray-900 capitalize">
											{selectedAuto.deuda}
										</p>
									</div>
								</div>
							</div>

							{/* Descripción */}
							{selectedAuto.descripcion && (
								<div className="mb-8">
									<h3 className="text-lg font-bold text-gray-900 mb-4">Descripción</h3>
									<p className="text-gray-700 bg-gray-50 p-6 rounded-lg leading-relaxed">
										{selectedAuto.descripcion}
									</p>
								</div>
							)}

							{/* Acciones */}
							<div className="flex gap-4 pt-6 border-t border-gray-200">
								<Link
									href={`/stock/${selectedAuto.id}`}
										className="px-6 py-3 bg-slate-600 hover:bg-slate-700 text-white font-semibold rounded-lg transition-colors inline-block"
								>
									✏️ Editar Auto
								</Link>
							</div>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
