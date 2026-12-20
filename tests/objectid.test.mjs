import assert from 'node:assert/strict';
import test from 'node:test';

import { Matrix4, MeshBasicMaterial } from 'three';

import { CityObjectsInstancedMesh } from '../src/objects/CityObjectsInstancedMesh.js';
import { CityObjectsMesh } from '../src/objects/CityObjectsMesh.js';
import { CityObjectsPoints } from '../src/objects/CityObjectsPoints.js';

const OBJECT_COUNT = 70001;
const citymodel = {
	CityObjects: Object.fromEntries(
		Array.from( { length: OBJECT_COUNT }, ( _, i ) => [ `object-${ i }`, { type: 'Building' } ] )
	)
};

const geometryData = {
	objectIds: [ 65536, 70000, 65537 ],
	objectType: [ 0, 0, 0 ],
	semanticSurfaces: [ 0, 0, 0 ],
	geometryIds: [ 0, 0, 0 ],
	lodIds: [ 0, 0, 0 ],
	boundaryIds: [ 0, 0, 0 ],
	materials: {},
	textures: {}
};
const vertices = [ 0, 0, 0, 1, 0, 0, 0, 1, 0 ];
const material = new MeshBasicMaterial();

test( 'mesh preserves object IDs above 65535', () => {

	const mesh = new CityObjectsMesh( citymodel, vertices, geometryData, null, material );
	const ids = mesh.geometry.getAttribute( 'objectid' );

	assert.ok( ids.array instanceof Uint32Array );
	assert.deepEqual( Array.from( ids.array ), [ 65536, 70000, 65537 ] );
	const info = mesh.resolveIntersectionInfo( { face: { a: 1 } } );
	assert.equal( info.objectIndex, 70000 );
	assert.equal( info.objectId, 'object-70000' );

} );

test( 'points preserve object IDs above 65535', () => {

	const points = new CityObjectsPoints(
		citymodel,
		vertices,
		{ ...geometryData, objectIds: [ 65536 ] },
		null,
		material
	);
	const ids = points.geometry.getAttribute( 'objectid' );

	assert.ok( ids.array instanceof Uint32Array );
	assert.deepEqual( Array.from( ids.array ), [ 65536 ] );
	const info = points.resolveIntersectionInfo( { index: 0 } );
	assert.equal( info.objectIndex, 65536 );
	assert.equal( info.objectId, 'object-65536' );

} );

test( 'instanced mesh preserves object IDs above 65535', () => {

	const instanceData = {
		objectIds: [ 65536 ],
		objectType: [ 0 ],
		geometryIds: [ 0 ],
		matrices: [ new Matrix4() ]
	};
	const mesh = new CityObjectsInstancedMesh(
		citymodel,
		vertices,
		geometryData,
		instanceData,
		null,
		material
	);
	const ids = mesh.geometry.getAttribute( 'objectid' );

	assert.ok( ids.array instanceof Uint32Array );
	assert.deepEqual( Array.from( ids.array ), [ 65536 ] );
	const info = mesh.resolveIntersectionInfo( { face: { a: 0 }, instanceId: 0 } );
	assert.equal( info.objectIndex, 65536 );
	assert.equal( info.objectId, 'object-65536' );

} );
