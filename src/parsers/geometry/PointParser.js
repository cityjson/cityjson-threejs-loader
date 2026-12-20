import { POINTS, GeometryData } from './GeometryData.js';
import { BaseParser } from './BaseParser.js';

export class PointParser extends BaseParser {

	constructor( json, objectIds, objectColors ) {

		super( json, objectIds, objectColors );

		this.geomData = new GeometryData( POINTS );

	}

	clean() {

		this.geomData = new GeometryData( POINTS );

	}

	handles( geometry ) {

		return geometry.type == "MultiPoint";

	}

	parseGeometry( geometry, objectId, geomIdx ) {

		const semanticSurfaces = geometry.semantics ? geometry.semantics.surfaces : [];

		if ( geometry.type == "MultiPoint" ) {

			const cityObj = this.json.CityObjects[ objectId ];

			const idIdx = cityObj ? this.getObjectIdx( objectId ) : - 1;

			const objType = cityObj ? this.getObjectTypeIdx( cityObj.type ) : - 1;

			const lodIdx = this.getLodIndex( geometry.lod );

			const points = geometry.boundaries;

			for ( let i = 0; i < points.length; i ++ ) {

				const semantics = geometry.semantics ? geometry.semantics.values : [];
				const surfaceType = this.getSurfaceTypeIdx( i, semantics, semanticSurfaces );

				this.geomData.addVertex( points[ i ],
					idIdx,
					objType,
					surfaceType,
					geomIdx,
					i,
					lodIdx );

			}

		}

	}

}
