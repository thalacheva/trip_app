# Active Record does not know the PostGIS `geography` type and warns about an
# "unknown OID" whenever it reads the campsites columns. The column is only used
# inside SQL, so treating it as a string is enough.
ActiveSupport.on_load(:active_record_postgresqladapter) do
  singleton_class.prepend(Module.new do
    def initialize_type_map(map)
      super
      map.register_type "geography", ActiveRecord::Type::String.new
    end
  end)
end
