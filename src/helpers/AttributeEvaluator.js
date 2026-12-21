export class AttributeEvaluator {

	constructor( citymodel, attributeName, includeNulls = false, checkParents = true, checkChildren = true ) {

		this.citymodel = citymodel;
		this.attributeName = attributeName;

		this.includeNulls = includeNulls;
		this.checkParents = checkParents;
		this.checkChildren = checkChildren;

		this.allValues = [];
		this.uniqueValues = [];

	}

	getAttributeValue( objectId, checkParent = true, checkChildren = true, visited = new Set() ) {

		if ( visited.has( objectId ) ) {

			return null;

		}

		const cityobject = this.citymodel && this.citymodel.CityObjects ? this.citymodel.CityObjects[ objectId ] : null;
		if ( ! cityobject ) {

			return null;

		}

		const currentVisited = new Set( visited );
		currentVisited.add( objectId );

		if ( cityobject.attributes && cityobject.attributes[ this.attributeName ] !== undefined ) {

			return cityobject.attributes[ this.attributeName ];

		}

		if ( checkParent && Array.isArray( cityobject.parents ) ) {

			for ( const parentId of cityobject.parents ) {

				const value = this.getAttributeValue( parentId, true, false, currentVisited );
				if ( value !== null && value !== undefined ) {

					return value;

				}

			}

		}

		const related = Array.isArray( cityobject.children ) && cityobject.children.length > 0 ? cityobject.children : cityobject.members;
		if ( checkChildren && Array.isArray( related ) ) {

			for ( const childId of related ) {

				const value = this.getAttributeValue( childId, false, true, currentVisited );
				if ( value !== null && value !== undefined ) {

					return value;

				}

			}

		}

		return null;

	}

	getAllValues() {

		if ( this.allValues.length == 0 ) {

			const allValues = [];

			for ( const objId in this.citymodel.CityObjects ) {

				allValues.push( String( this.getAttributeValue( objId, this.checkParents, this.checkChildren ) ) );

			}

			this.allValues = allValues;

		}

		return this.allValues;

	}

	getUniqueValues() {

		if ( this.uniqueValues.length == 0 ) {

			const uniqueValues = new Set( this.getAllValues() );

			if ( ! this.includeNulls ) {

				uniqueValues.delete( "null" );

			}

			// This is a weird hack, but it's because sorting of keys is different
			// than sorting the values in any logical way. So we create a fake
			// object and just take its keys with the order that JS decides to
			// sort them.

			const colors = {};

			for ( const value of [ ...uniqueValues ].sort() ) {

				colors[ value ] = '';

			}

			this.uniqueValues = Object.keys( colors );

		}

		return this.uniqueValues;

	}

	createColors() {

		const uniqueValues = this.getUniqueValues();
		const colors = {};

		for ( const value of uniqueValues ) {

			colors[ value ] = Math.floor( Math.random() * 0xffffff );

		}

		return colors;

	}

}
