class AddImageUrlToCampsites < ActiveRecord::Migration[7.1]
  def change
    add_column :campsites, :image_url, :string, limit: 255
  end
end
