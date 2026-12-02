using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using WorldCitiesAPI.Data.Models;

namespace WorldCitiesAPI.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {

        public DbSet<City> Cities => Set<City>();
        public DbSet<Country> Countries => Set<Country>();

        public ApplicationDbContext() : base()
        {

        }

        public ApplicationDbContext(DbContextOptions options): base(options)
        {

        }

        // overwrite the OnConfiguring method to retry upon failure
        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
                optionsBuilder.UseSqlServer("name=ConnectionStrings:DefaultConnection", options => options.EnableRetryOnFailure());
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // add the EntityTypeConfiguration classes
            /* typeof(ApplicationDbContext).Assembly: This tells Entity Framework to look for a specific container of code—the compiled file (DLL)
            where your ApplicationDbContext class is located.
            .ApplyConfigurationsFromAssembly(): This method then scans that entire container. It automatically finds any and all classes that implement 
            the IEntityTypeConfiguration<T> interface and applies the configuration for each entity.
            */
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);

            /*  //Stacked fluent API code instead of using separate separate entity type classes and importing them
                modelBuilder.Entity<City>().ToTable("Cities");
                modelBuilder.Entity<City>().HasKey(x => x.Id);
                modelBuilder.Entity<City>().Property(x => x.Id).IsRequired();
                modelBuilder.Entity<City>().Property(x => x.Lat).HasColumnType("decimal(7, 4)");
                modelBuilder.Entity<City>().Property(x => x.Lon).HasColumnType("decimal(7, 4)");

                modelBuilder.Entity<Country>().ToTable("Countries");
                modelBuilder.Entity<Country>().HasKey(x => x.Id);
                modelBuilder.Entity<Country>().Property(x => x.Id).IsRequired();
                modelBuilder.Entity<City>().HasOne(x => x.Country).WithMany(y => y.Cities).HasForeignKey(x => x.CountryId);

            */
        }

    }
}