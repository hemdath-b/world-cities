using Microsoft.EntityFrameworkCore;
using System.Collections.Concurrent;
using System.Linq.Dynamic.Core; //allows you to perform linq queries on string based expressions
using System.Reflection;

namespace WorldCitiesAPI.Data
{

    // Generic class that encapsulates the result of a paginated, sorted, and filtered query
    public class ApiResult<T>
    {
        /// <summary>
        /// Private constructor called by the CreateAsync method
        /// </summary>
        
        private ApiResult(List<T> data, int count, int pageIndex, int pageSize, string? sortColumn, string? sortOrder, string? filterColumn, string? filterQuery)
        {

            Data = data;
            PageIndex = pageIndex;
            PageSize = pageSize;
            TotalCount = count;
            TotalPages = (int)Math.Ceiling(count / (double)pageSize);
            SortColumn = sortColumn;
            SortOrder = sortOrder;
            FilterColumn = filterColumn;
            FilterQuery = filterQuery;

        }

        #region Methods
        /// <summary>
        /// Pages, sorts and/or filters a IQueryable source
        /// <summary>
        /// Pages and/or sorts an IQueryable source
        /// </summary>
        /// <param name="source"> An IQueryable source of generic type</param>
        /// <param name="pageIndex"> Zero-based current page index (0 = first page) </param>
        /// <param name="pageSize"> The actual size of each page </param>
        /// <param name="sortColumn"> The sorting of column name </param>
        /// <param name="sortOrder"> The sorting order ("ASC" or "DESC") </param>
        /// <param name="filterColumn"> The filtering column name </param>
        /// <param name="filterQuery"> The filtering query (value to look up) </param>
        /// <returns>
        /// An object containing the IQuerable paging/sorted/filtered result and all the relevant paging/sorting/filtering navigation info
        /// </returns>

        // Any public field, property, or property with a get accessor on your C# class will be included in the 
        // serialized JSON output automatically by the framework eg TotalCount, HasPreviousPage, HasNextPage
        public static async Task<ApiResult<T>> CreateAsync(IQueryable<T> source, int pageIndex, int pageSize, string? sortColumn = null, string? sortOrder = null, string? filterColumn = null, string? filterQuery = null)
        {

            string? sqlDebugString = null;

            // Implementation of the filtering feature
            if (!string.IsNullOrEmpty(filterColumn) && !string.IsNullOrEmpty(filterQuery) && IsValidProperty(filterColumn))
            {
                //source = source.Where(string.Format("{0}.StartsWith(@0)", filterColumn, filterQuery)); <- Old syntax
                source = source.Where($"{filterColumn}.StartsWith(@0)", filterQuery);
            }

            var count = await source.CountAsync();
 
            // Implementation of sorting feature
            if (!string.IsNullOrEmpty(sortColumn) && IsValidProperty(sortColumn))
            {
                sortOrder = !string.IsNullOrEmpty(sortOrder) && sortOrder.ToUpper() == "ASC" ? "ASC" : "DESC";

                source = source.OrderBy($"{sortColumn} {sortOrder}"); 
            
            }

            var paginatedQuery = source.Skip(pageIndex * pageSize).Take(pageSize);
            // Pre-processor directive. Tells the compiler to look at this code only in development mode
            #if DEBUG
            //Capture the exact SQL going out or the data list (for debug purposes)
            sqlDebugString = paginatedQuery.ToQueryString();
            #endif

            //Execute the query asynchronously to get the concrete data
            var data = await paginatedQuery.ToListAsync();

            return new ApiResult<T>(data, count, pageIndex, pageSize, sortColumn, sortOrder, filterColumn, filterQuery);
            
        }
        #endregion

        #region Methods

        /// <summary>
        /// Checks if the given property name exists on the generic type <typeparamref name="T" />
        /// to protect against injection attacks by ensuring the client is requesting a valid column
        /// </summary>
        public static bool IsValidProperty(string propertyName, bool throwExceptionIfNotFound = true)
        {
            // Use Reflection (typeof(T)) to get metadata about the generic type T (eg City)
            // GetProperty attempts to find a property matching 'propertyName'
            var prop = typeof(T).GetProperty(
                propertyName, 
                BindingFlags.IgnoreCase |   // 1. Search for property regardless of case (eg 'id' matches with 'ID')
                BindingFlags.Public |       // 2. Must be a public property
                BindingFlags.Instance       // 3. Must be an instance property (not static)
            );

            // Check if the property was not gound (prop == null) and
            // the method was configured to throw an exception on failure
            if (prop == null && throwExceptionIfNotFound)
            {
                
                // Throw an exception if an invalid property name is provided
                throw new NotSupportedException(string.Format($"Error: Property '{propertyName}' does not exist!"));

            }

            // Return true if the property was found, and false otherwise
            return prop != null;
        }
        #endregion

         #region Properties
        /// <summary>
        /// The data result
        /// </summary>
        public List<T> Data {get; private set;}

        /// <summary>
        /// Zero-baed index of current page
        /// </summary>
        public int PageIndex {get; private set;}

        ///<summary>
        /// Number of items contained in each page
        /// <summary>
        public int PageSize {get; private set;}

        /// <summary>
        /// Sorts the column depending on criteria
        /// </summary>
        public string? SortColumn {get; private set;}

        /// <summary>
        /// Sorts either ascending or descending order
        /// </summary>
        public string? SortOrder {get; private set;}

        ///<summary>
        /// Total items count
        /// </summary>
        public int TotalCount {get; private set;}
        
        ///<summary>
        /// Total pages count
        /// </summary>
        public int TotalPages {get; private set;}

        ///<summary>
        /// TRUE if the current page has a previous page, FALSE otherwise
        /// </summary>
        public bool HasPreviousPage
        {
            get
            {
                return (PageIndex > 0);
            }
        }

        ///<summary>
        /// TRUE if the current page has a next page, FALSE otherwise
        /// </summary>
        public bool HasNextPage
        {
            get 
            {
                return ((PageIndex +1) < TotalPages);
            }
        
        }


        /// <summary>
        /// Filter column name (or null if none is set)
        /// </summary>
        public string? FilterColumn {get; private set;}

        /// <summary>
        /// Filter query string (to be used within the given FilterColumn)
        /// </summary>
        public string? FilterQuery {get; private set;}

        #endregion
    }
}